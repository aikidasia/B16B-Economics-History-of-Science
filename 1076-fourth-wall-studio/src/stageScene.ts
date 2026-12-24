import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  computeBoundsTree,
  disposeBoundsTree,
  acceleratedRaycast,
} from 'three-mesh-bvh';
import type { ActorState, CameraPreset, Scenario, StageConfig } from './types';
import { warmupShaders } from './shaderWarmup';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

interface ActorVisual {
  id: 'maya' | 'leo' | 'jordan';
  root: THREE.Group;
  model: THREE.Object3D;
  head: THREE.Object3D | null;
  armL: THREE.Object3D | null;
  armR: THREE.Object3D | null;
  ring: THREE.Mesh;
  hitCylinder: THREE.Mesh;
  targetPos: THREE.Vector3;
  targetRotY: number;
}

export class StageScene {
  private canvas: HTMLCanvasElement;
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;

  private stageFloorHitMesh!: THREE.Mesh;
  private actors: Map<'maya' | 'leo' | 'jordan', ActorVisual> = new Map();
  private realismPropsGroup = new THREE.Group();
  private brechtPropsGroup = new THREE.Group();
  private lightRigGroup = new THREE.Group();
  private curtainLeft!: THREE.Mesh;
  private curtainRight!: THREE.Mesh;

  // Constant lights (intensity-driven only, <= 2 SpotLights for mobile GPU budget)
  private hemiLight!: THREE.HemisphereLight;
  private dirLight!: THREE.DirectionalLight;
  private warmSpot!: THREE.SpotLight;
  private coolSpot!: THREE.SpotLight;

  // Volumetric beams & floor pools
  private warmBeamMat!: THREE.MeshBasicMaterial;
  private coolBeamMat!: THREE.MeshBasicMaterial;
  private warmPoolMat!: THREE.MeshBasicMaterial;
  private coolPoolMat!: THREE.MeshBasicMaterial;
  private rigLensMaterials: THREE.MeshStandardMaterial[] = [];

  // Fourth wall & Brechtian projections
  private fourthWallMesh!: THREE.Mesh;
  private fourthWallCanvas!: HTMLCanvasElement;
  private fourthWallTex!: THREE.CanvasTexture;
  private fourthWallBroken = false;

  private projectionGroup = new THREE.Group();
  private projectionCanvas!: HTMLCanvasElement;
  private projectionTex!: THREE.CanvasTexture;

  private easelPlacardCanvas!: HTMLCanvasElement;
  private easelPlacardTex!: THREE.CanvasTexture;
  private easelPlacardMesh!: THREE.Mesh;

  // Camera transitions & animation state
  private desiredCamPos = new THREE.Vector3(0, 6.2, 8.2);
  private desiredTarget = new THREE.Vector3(0, 0.85, -0.1);
  private lerpingCamera = false;
  private elapsed = 0;
  private speakingActorId: 'maya' | 'leo' | 'jordan' | null = null;
  private speakingGesture: 'talk' | 'point' | 'appeal' = 'talk';
  private isTitleOrbit = true;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private onActorSelect?: (id: 'maya' | 'leo' | 'jordan') => void;
  private onStageFloorTap?: (x: number, z: number) => void;
  private currentConfig: StageConfig | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onActorSelect?: (id: 'maya' | 'leo' | 'jordan') => void;
      onStageFloorTap?: (x: number, z: number) => void;
    }
  ) {
    this.canvas = canvas;
    this.onActorSelect = callbacks.onActorSelect;
    this.onStageFloorTap = callbacks.onStageFloorTap;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#10131a');
    this.scene.fog = new THREE.Fog('#10131a', 14, 30);

    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, w / Math.max(h, 1), 0.1, 60);
    this.camera.position.copy(this.desiredCamPos);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.copy(this.desiredTarget);
    this.controls.minDistance = 5.2;
    this.controls.maxDistance = 14.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.minAzimuthAngle = -Math.PI * 0.38;
    this.controls.maxAzimuthAngle = Math.PI * 0.38;
    this.controls.enablePan = false;
    this.controls.addEventListener('start', () => {
      this.lerpingCamera = false;
    });

    this.renderer.setSize(w, h, false);
    this.setupLights();
    this.buildBlackboxTheater();
    this.bindPointerEvents();

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private setupLights(): void {
    // High enough ambient/hemisphere fill so dark blackbox silhouettes stay crisp
    this.hemiLight = new THREE.HemisphereLight('#fff2e0', '#253048', 1.15);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight('#f8f4ec', 1.25);
    this.dirLight.position.set(2.5, 9.5, 5.0);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 22;
    const d = 6.5;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);

    // Warm Spotlight (Stage Right / Left-front warm pool)
    this.warmSpot = new THREE.SpotLight('#ffad5c', 55, 16, Math.PI * 0.25, 0.55, 1.5);
    this.warmSpot.position.set(-2.2, 4.4, 2.0);
    this.warmSpot.target.position.set(-0.35, 0, -0.1);
    this.scene.add(this.warmSpot, this.warmSpot.target);

    // Cool Spotlight (Stage Left / Right-front cool pool)
    this.coolSpot = new THREE.SpotLight('#8cc9ff', 35, 16, Math.PI * 0.25, 0.55, 1.5);
    this.coolSpot.position.set(2.2, 4.4, 2.0);
    this.coolSpot.target.position.set(0.35, 0, -0.1);
    this.scene.add(this.coolSpot, this.coolSpot.target);
  }

  private buildBlackboxTheater(): void {
    // 1. Studio floor around the miniature stage
    const studioFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ color: '#141821', roughness: 0.92 })
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -0.56;
    studioFloor.receiveShadow = true;
    this.scene.add(studioFloor);

    // 2. Raised miniature blackbox stage platform (top at y = 0)
    const texLoader = new THREE.TextureLoader();
    const woodTex = texLoader.load('assets/textures/stage_wood.png');
    woodTex.colorSpace = THREE.SRGBColorSpace;
    woodTex.wrapS = THREE.RepeatWrapping;
    woodTex.wrapT = THREE.RepeatWrapping;
    woodTex.repeat.set(2.4, 1.8);

    const stageDeckGeo = new THREE.BoxGeometry(8.2, 0.55, 5.6);
    const stageDeckMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: '#cfd4dc',
      roughness: 0.68,
      metalness: 0.06,
    });
    const stageDeck = new THREE.Mesh(stageDeckGeo, stageDeckMat);
    stageDeck.position.set(0, -0.275, 0);
    stageDeck.receiveShadow = true;
    this.scene.add(stageDeck);

    // Sleek dark apron trim around stage edge
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#1e222d',
      roughness: 0.45,
      metalness: 0.3,
    });
    const apronFront = new THREE.Mesh(new THREE.BoxGeometry(8.36, 0.14, 0.12), trimMat);
    apronFront.position.set(0, -0.05, 2.82);
    this.scene.add(apronFront);

    // Blocking grid & spike tape overlay (y = 0.005)
    const gridTex = this.createBlockingGridTexture();
    const gridMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.0, 5.4),
      new THREE.MeshBasicMaterial({
        map: gridTex,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      })
    );
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.y = 0.005;
    this.scene.add(gridMesh);
    this.stageFloorHitMesh = gridMesh;

    // 3. Backstage blackbox cyclorama wall & side wings
    const backWallMat = new THREE.MeshStandardMaterial({
      color: '#1a1f2b',
      roughness: 0.88,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.4, 0.2), backWallMat);
    backWall.position.set(0, 1.95, -2.9);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Proscenium header beam
    const prosceniumHeader = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.38, 0.36), trimMat);
    prosceniumHeader.position.set(0, 4.25, 2.75);
    this.scene.add(prosceniumHeader);

    // Side pillars
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.7, 0.32), trimMat);
    pillarL.position.set(-4.18, 2.05, 2.75);
    const pillarR = pillarL.clone();
    pillarR.position.x = 4.18;
    this.scene.add(pillarL, pillarR);

    // Velvet wing curtains (slide wider in Brecht mode)
    const curtainMat = new THREE.MeshStandardMaterial({
      color: '#6e1c28',
      roughness: 0.85,
    });
    this.curtainLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.15, 0.14), curtainMat);
    this.curtainLeft.position.set(-3.45, 2.08, 2.52);
    this.curtainRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.15, 0.14), curtainMat);
    this.curtainRight.position.set(3.45, 2.08, 2.52);
    this.scene.add(this.curtainLeft, this.curtainRight);

    // 4. Miniature Audience Seating Tier (Downstage +Z so Fourth Wall direction is unmistakable!)
    const seatMat = new THREE.MeshStandardMaterial({ color: '#4d1b26', roughness: 0.78 });
    const riserMat = new THREE.MeshStandardMaterial({ color: '#1b1f29', roughness: 0.85 });
    for (let row = 0; row < 2; row++) {
      const z = 3.9 + row * 0.95;
      const yBase = -0.52 + row * 0.12;
      const riser = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 0.82), riserMat);
      riser.position.set(0, yBase, z);
      this.scene.add(riser);
      for (let col = -3; col <= 3; col++) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.42), seatMat);
        seat.position.set(col * 0.88, yBase + 0.28, z + 0.08);
        this.scene.add(seat);
      }
    }

    // 5. Volumetric Spotlight Cones & Floor Light Pools
    const beamGeo = new THREE.ConeGeometry(2.15, 4.8, 28, 1, true);
    beamGeo.translate(0, -2.4, 0);
    const beamAlphaTex = this.createBeamGradientTexture();

    this.warmBeamMat = new THREE.MeshBasicMaterial({
      color: '#ffad5c',
      alphaMap: beamAlphaTex,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const warmBeam = new THREE.Mesh(beamGeo, this.warmBeamMat);
    warmBeam.position.set(-2.2, 4.3, 2.0);
    warmBeam.lookAt(-0.35, 0, -0.1);
    warmBeam.rotateX(-Math.PI / 2);
    this.scene.add(warmBeam);

    this.coolBeamMat = new THREE.MeshBasicMaterial({
      color: '#8cc9ff',
      alphaMap: beamAlphaTex,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const coolBeam = new THREE.Mesh(beamGeo, this.coolBeamMat);
    coolBeam.position.set(2.2, 4.3, 2.0);
    coolBeam.lookAt(0.35, 0, -0.1);
    coolBeam.rotateX(-Math.PI / 2);
    this.scene.add(coolBeam);

    const poolTex = this.createLightPoolTexture();
    const poolGeo = new THREE.PlaneGeometry(4.6, 4.6);
    this.warmPoolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      color: '#ffad5c',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const warmPool = new THREE.Mesh(poolGeo, this.warmPoolMat);
    warmPool.rotation.x = -Math.PI / 2;
    warmPool.position.set(-0.55, 0.009, 0.0);
    this.scene.add(warmPool);

    this.coolPoolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      color: '#8cc9ff',
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coolPool = new THREE.Mesh(poolGeo, this.coolPoolMat);
    coolPool.rotation.x = -Math.PI / 2;
    coolPool.position.set(0.55, 0.011, 0.0);
    this.scene.add(coolPool);

    // 6. Overhead Aluminum Light Rig Truss (lowers into view in Brecht mode)
    const trussMat = new THREE.MeshStandardMaterial({
      color: '#8d96a6',
      roughness: 0.35,
      metalness: 0.78,
    });
    const barFront = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 0.08), trussMat);
    barFront.position.set(0, 0, 0.18);
    const barBack = barFront.clone();
    barBack.position.z = -0.18;
    this.lightRigGroup.add(barFront, barBack);
    for (let x = -3.0; x <= 3.0; x += 1.0) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.38), trussMat);
      strut.position.set(x, 0, 0);
      this.lightRigGroup.add(strut);
    }
    this.lightRigGroup.position.set(0, 4.9, 1.35);
    this.scene.add(this.lightRigGroup);

    // 7. Translucent Fourth Wall Indicator Strip along Downstage Edge
    this.fourthWallCanvas = document.createElement('canvas');
    this.fourthWallCanvas.width = 1024;
    this.fourthWallCanvas.height = 128;
    this.fourthWallTex = new THREE.CanvasTexture(this.fourthWallCanvas);
    this.fourthWallTex.colorSpace = THREE.SRGBColorSpace;
    this.renderFourthWallTexture(false);

    this.fourthWallMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(7.4, 0.56),
      new THREE.MeshBasicMaterial({
        map: this.fourthWallTex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.fourthWallMesh.position.set(0, 0.28, 2.74);
    this.scene.add(this.fourthWallMesh);

    // 8. Giant Brechtian Projected Social Statistics Banner (above actors)
    this.projectionCanvas = document.createElement('canvas');
    this.projectionCanvas.width = 1024;
    this.projectionCanvas.height = 288;
    this.projectionTex = new THREE.CanvasTexture(this.projectionCanvas);
    this.projectionTex.colorSpace = THREE.SRGBColorSpace;
    this.renderProjectionBanner('62% OF SCHOOLS CUT ARTS FIRST', 'WHEN ANNUAL BUDGETS TIGHTEN');

    const bannerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.56, 0.08),
      new THREE.MeshStandardMaterial({ color: '#1c2330', roughness: 0.5, metalness: 0.4 })
    );
    const bannerScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 1.4),
      new THREE.MeshBasicMaterial({ map: this.projectionTex })
    );
    bannerScreen.position.z = 0.05;
    this.projectionGroup.add(bannerFrame, bannerScreen);
    this.projectionGroup.position.set(0, 5.2, -2.55);
    this.scene.add(this.projectionGroup);

    // 9. Props container groups
    this.scene.add(this.realismPropsGroup);
    this.scene.add(this.brechtPropsGroup);

    // Easel Placard Face (attached to brechtPropsGroup)
    this.easelPlacardCanvas = document.createElement('canvas');
    this.easelPlacardCanvas.width = 512;
    this.easelPlacardCanvas.height = 320;
    this.easelPlacardTex = new THREE.CanvasTexture(this.easelPlacardCanvas);
    this.easelPlacardTex.colorSpace = THREE.SRGBColorSpace;
    this.renderEaselPlacard('SCENE 1: BUDGET CUTS');

    this.easelPlacardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.46),
      new THREE.MeshBasicMaterial({ map: this.easelPlacardTex })
    );
    // Align cleanly in front of BrechtEasel frame with zero z-fighting
    this.easelPlacardMesh.position.set(-1.75, 1.32, -0.595);
    this.brechtPropsGroup.add(this.easelPlacardMesh);
  }

  public async loadAssets(): Promise<void> {
    const loader = new GLTFLoader();

    const [mayaGltf, leoGltf, jordanGltf, realismGltf, brechtGltf, rigGltf] = await Promise.all([
      loader.loadAsync('assets/models/actor_maya.glb'),
      loader.loadAsync('assets/models/actor_leo.glb'),
      loader.loadAsync('assets/models/actor_jordan.glb'),
      loader.loadAsync('assets/models/props_realism.glb'),
      loader.loadAsync('assets/models/props_brecht.glb'),
      loader.loadAsync('assets/models/spotlight_rig.glb'),
    ]);

    const enableShadows = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    };

    // Add props
    enableShadows(realismGltf.scene);
    this.realismPropsGroup.add(realismGltf.scene);

    enableShadows(brechtGltf.scene);
    this.brechtPropsGroup.add(brechtGltf.scene);

    // Add 4 spotlight cans along overhead rig
    const canPositions = [-2.4, -0.85, 0.85, 2.4];
    for (let i = 0; i < canPositions.length; i++) {
      const can = rigGltf.scene.clone(true);
      can.position.set(canPositions[i], -0.45, 0.14);
      can.rotation.x = 0.52;
      this.lightRigGroup.add(can);

      // Glowing Fresnel lens disc
      const lensMat = new THREE.MeshStandardMaterial({
        color: i < 2 ? '#ffbd73' : '#a8dcff',
        emissive: i < 2 ? '#ffaa44' : '#66ccff',
        emissiveIntensity: 1.4,
        roughness: 0.2,
      });
      this.rigLensMaterials.push(lensMat);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), lensMat);
      lens.position.set(canPositions[i], -0.37, 0.34);
      lens.rotation.x = 0.52;
      this.lightRigGroup.add(lens);
    }

    // Build interactive actor visuals
    const actorEntries: Array<{ id: 'maya' | 'leo' | 'jordan'; gltf: typeof mayaGltf; ringColor: string }> = [
      { id: 'maya', gltf: mayaGltf, ringColor: '#e8686f' },
      { id: 'leo', gltf: leoGltf, ringColor: '#f2b84b' },
      { id: 'jordan', gltf: jordanGltf, ringColor: '#4bc6c9' },
    ];

    for (const entry of actorEntries) {
      const root = new THREE.Group();
      const model = entry.gltf.scene;
      enableShadows(model);
      root.add(model);

      const head = model.getObjectByName('Head') ?? null;
      const armL = model.getObjectByName('ArmL') ?? null;
      const armR = model.getObjectByName('ArmR') ?? null;

      // Selection highlight ring at actor's feet
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.52, 28),
        new THREE.MeshBasicMaterial({
          color: entry.ringColor,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.025;
      root.add(ring);

      // Invisible tap hit cylinder for easy clicking/tapping on mobile & desktop
      const hitCylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 1.55, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitCylinder.position.y = 0.78;
      hitCylinder.userData.actorId = entry.id;
      root.add(hitCylinder);

      this.scene.add(root);
      this.actors.set(entry.id, {
        id: entry.id,
        root,
        model,
        head,
        armL,
        armR,
        ring,
        hitCylinder,
        targetPos: new THREE.Vector3(),
        targetRotY: 0,
      });
    }

    // Warm up WebGL2 shaders before opening the Start button
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
    });
  }

  public applyConfig(config: StageConfig, scenario: Scenario, immediate = false): void {
    this.currentConfig = config;

    // Update lighting intensities & gel colors
    const warmColor = new THREE.Color(config.warmGel);
    const coolColor = new THREE.Color(config.coolGel);
    this.warmSpot.color.copy(warmColor);
    this.coolSpot.color.copy(coolColor);
    this.warmSpot.intensity = (config.warmLight / 100) * 92;
    this.coolSpot.intensity = (config.coolLight / 100) * 92;

    // Shift ambient/key fill slightly cooler/brighter when exposed Brechtian worklights are ON
    const warmRatio = config.warmLight / Math.max(1, config.warmLight + config.coolLight);
    this.hemiLight.color.set('#cce6ff').lerp(new THREE.Color('#ffe8c8'), warmRatio);
    this.hemiLight.intensity = 0.95 + (config.visibleRig ? 0.55 : 0.12);
    this.dirLight.intensity = config.visibleRig ? 1.65 : 1.25;

    // Volumetric beams & floor pools
    this.warmBeamMat.color.copy(warmColor);
    this.warmBeamMat.opacity = (config.warmLight / 100) * 0.24;
    this.coolBeamMat.color.copy(coolColor);
    this.coolBeamMat.opacity = (config.coolLight / 100) * 0.24;

    this.warmPoolMat.color.copy(warmColor);
    this.warmPoolMat.opacity = (config.warmLight / 100) * 0.55;
    this.coolPoolMat.color.copy(coolColor);
    this.coolPoolMat.opacity = (config.coolLight / 100) * 0.55;

    // Rig lens glow
    this.rigLensMaterials.forEach((m, idx) => {
      const col = idx < 2 ? warmColor : coolColor;
      const lvl = idx < 2 ? config.warmLight / 100 : config.coolLight / 100;
      m.color.copy(col);
      m.emissive.copy(col);
      m.emissiveIntensity = 0.25 + lvl * 2.2;
    });

    // Set visibility
    this.realismPropsGroup.visible = config.setMode === 'realism';
    this.brechtPropsGroup.visible = config.setMode === 'minimalist';

    // Update Brechtian banners
    this.renderProjectionBanner(scenario.projectedStatHeadline, scenario.projectedStatSubline);
    this.renderEaselPlacard(scenario.easelPlacardText);

    // Fourth Wall state: broken if any active actor uses direct address OR projectedStats/visibleRig
    const activeActors = config.actors.filter((a) => a.active);
    const anyDirect = activeActors.some((a) => a.facing === 'audience');
    const broken = anyDirect || config.projectedStats || config.visibleRig;
    if (broken !== this.fourthWallBroken) {
      this.fourthWallBroken = broken;
      this.renderFourthWallTexture(broken);
    }

    // Update actor positions, facing, and selection ring
    for (const actorState of config.actors) {
      const vis = this.actors.get(actorState.id);
      if (!vis) continue;
      vis.root.visible = actorState.active;
      vis.targetPos.set(actorState.x, 0, actorState.z);
      vis.targetRotY = this.computeActorYaw(actorState, activeActors);

      const isSelected = actorState.id === config.selectedActorId;
      (vis.ring.material as THREE.MeshBasicMaterial).opacity = isSelected ? 0.92 : 0.28;
      vis.ring.scale.setScalar(isSelected ? 1.12 : 0.88);

      if (immediate) {
        vis.root.position.copy(vis.targetPos);
        vis.root.rotation.y = vis.targetRotY;
      }
    }

    if (immediate) {
      this.lightRigGroup.position.y = config.visibleRig ? 3.85 : 5.15;
      this.projectionGroup.position.y = config.projectedStats ? 2.55 : 5.6;
      const curtainX = config.visibleRig ? 3.92 : 3.45;
      this.curtainLeft.position.x = -curtainX;
      this.curtainRight.position.x = curtainX;
    }
  }

  private computeActorYaw(actor: ActorState, activeActors: ActorState[]): number {
    if (actor.facing === 'audience') {
      // Audience sits along +Z; actor faces +Z at yaw = 0
      return 0;
    }
    // Face the average position of other active actors
    const others = activeActors.filter((o) => o.id !== actor.id);
    if (others.length === 0) return 0;
    let cx = 0;
    let cz = 0;
    for (const o of others) {
      cx += o.x;
      cz += o.z;
    }
    cx /= others.length;
    cz /= others.length;
    return Math.atan2(cx - actor.x, cz - actor.z);
  }

  public setTitleOrbit(active: boolean): void {
    this.isTitleOrbit = active;
    if (!active) {
      this.setCameraPreset('director');
    }
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.lerpingCamera = true;
    if (preset === 'director') {
      this.desiredCamPos.set(0, 5.4, 9.5);
      this.desiredTarget.set(0, 1.15, -0.2);
    } else if (preset === 'audience') {
      this.desiredCamPos.set(0, 2.35, 7.6);
      this.desiredTarget.set(0, 1.35, -0.4);
    } else {
      // Overhead tactical blocking view
      this.desiredCamPos.set(0, 10.6, 2.6);
      this.desiredTarget.set(0, 0.2, 0.0);
    }
  }

  public setSpeakingActor(
    actorId: 'maya' | 'leo' | 'jordan' | null,
    gesture: 'talk' | 'point' | 'appeal' = 'talk'
  ): void {
    this.speakingActorId = actorId;
    this.speakingGesture = gesture;
  }

  public getActorScreenPosition(actorId: 'maya' | 'leo' | 'jordan'): { x: number; y: number; visible: boolean } {
    const vis = this.actors.get(actorId);
    if (!vis || !vis.root.visible) return { x: 0, y: 0, visible: false };
    const worldPos = vis.root.position.clone().add(new THREE.Vector3(0, 1.72, 0));
    worldPos.project(this.camera);
    const x = (worldPos.x * 0.5 + 0.5) * this.canvas.clientWidth;
    const y = (-worldPos.y * 0.5 + 0.5) * this.canvas.clientHeight;
    return { x, y, visible: worldPos.z < 1 };
  }

  public update(dt: number): void {
    this.elapsed += dt;
    const k = Math.min(1, dt * 8);

    // Smooth title orbit
    if (this.isTitleOrbit) {
      const angle = Math.sin(this.elapsed * 0.24) * 0.36;
      this.camera.position.set(Math.sin(angle) * 8.4, 5.4, Math.cos(angle) * 8.4);
      this.camera.lookAt(0, 1.0, -0.15);
    } else {
      if (this.lerpingCamera) {
        this.camera.position.lerp(this.desiredCamPos, Math.min(1, dt * 4.5));
        this.controls.target.lerp(this.desiredTarget, Math.min(1, dt * 4.5));
        if (this.camera.position.distanceTo(this.desiredCamPos) < 0.04) {
          this.lerpingCamera = false;
        }
      }
      this.controls.update();
    }

    // Smooth stage rigging, curtains, and Brechtian projection banner
    if (this.currentConfig) {
      const targetRigY = this.currentConfig.visibleRig ? 3.85 : 5.15;
      this.lightRigGroup.position.y += (targetRigY - this.lightRigGroup.position.y) * k;

      const targetProjY = this.currentConfig.projectedStats ? 2.55 : 5.6;
      this.projectionGroup.position.y += (targetProjY - this.projectionGroup.position.y) * k;

      const targetCurtainX = this.currentConfig.visibleRig ? 3.92 : 3.45;
      this.curtainLeft.position.x += (-targetCurtainX - this.curtainLeft.position.x) * k;
      this.curtainRight.position.x += (targetCurtainX - this.curtainRight.position.x) * k;
    }

    // Smooth actor movement, rotation, and idle/speaking animations
    for (const vis of this.actors.values()) {
      if (!vis.root.visible) continue;
      vis.root.position.lerp(vis.targetPos, k);

      // Shortest angular lerp
      let diff = vis.targetRotY - vis.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      vis.root.rotation.y += diff * k;

      const isSpeaking = this.speakingActorId === vis.id;
      const idleBreath = Math.sin(this.elapsed * 2.2 + vis.id.length) * 0.025;

      if (vis.head) {
        if (isSpeaking) {
          vis.head.rotation.x = Math.sin(this.elapsed * 9.5) * 0.12;
          vis.head.rotation.y = Math.sin(this.elapsed * 4.2) * 0.14;
        } else {
          vis.head.rotation.x += (idleBreath - vis.head.rotation.x) * k;
          vis.head.rotation.y += (0 - vis.head.rotation.y) * k;
        }
      }
      if (vis.armL && vis.armR) {
        if (isSpeaking) {
          const amp = this.speakingGesture === 'point' ? 0.95 : this.speakingGesture === 'appeal' ? 0.72 : 0.42;
          vis.armR.rotation.x = -amp + Math.sin(this.elapsed * 7.5) * 0.18;
          vis.armL.rotation.x =
            this.speakingGesture === 'appeal'
              ? -0.65 + Math.cos(this.elapsed * 6.5) * 0.15
              : -0.22 + Math.sin(this.elapsed * 5.0) * 0.1;
        } else {
          vis.armL.rotation.x += (idleBreath * 0.8 - vis.armL.rotation.x) * k;
          vis.armR.rotation.x += (-idleBreath * 0.8 - vis.armR.rotation.x) * k;
        }
      }
    }
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private bindPointerEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (this.isTitleOrbit) return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 64) return; // Ignore orbit drags

      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // 1. Check actor hit cylinders first
      const actorHits = Array.from(this.actors.values())
        .filter((a) => a.root.visible)
        .map((a) => a.hitCylinder);
      const hitActor = this.raycaster.intersectObjects(actorHits, false);
      if (hitActor.length > 0) {
        const actorId = hitActor[0].object.userData.actorId as 'maya' | 'leo' | 'jordan';
        this.onActorSelect?.(actorId);
        return;
      }

      // 2. Otherwise check stage floor tap to move selected actor
      const hitFloor = this.raycaster.intersectObject(this.stageFloorHitMesh, false);
      if (hitFloor.length > 0) {
        const pt = hitFloor[0].point;
        const clampedX = Math.max(-3.1, Math.min(3.1, pt.x));
        const clampedZ = Math.max(-1.9, Math.min(2.1, pt.z));
        this.onStageFloorTap?.(clampedX, clampedZ);
      }
    });
  }

  private createBlockingGridTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 700;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);

    // Subtle theatrical spike-tape grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.lineWidth = 2;
    for (let x = 64; x < c.width; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, c.height - 24);
      ctx.stroke();
    }
    for (let y = 70; y < c.height; y += 112) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(c.width - 24, y);
      ctx.stroke();
    }

    // Center spike-tape X mark
    ctx.strokeStyle = 'rgba(245, 185, 86, 0.45)';
    ctx.lineWidth = 4;
    const cx = c.width / 2;
    const cy = c.height / 2;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 18);
    ctx.lineTo(cx + 18, cy + 18);
    ctx.moveTo(cx + 18, cy - 18);
    ctx.lineTo(cx - 18, cy + 18);
    ctx.stroke();

    // Stage direction labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UPSTAGE', cx, 42);
    ctx.fillText('DOWNSTAGE (AUDIENCE SIDE)', cx, c.height - 22);
    ctx.textAlign = 'left';
    ctx.fillText('STAGE RIGHT', 36, cy + 6);
    ctx.textAlign = 'right';
    ctx.fillText('STAGE LEFT', c.width - 36, cy + 6);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createBeamGradientTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    grad.addColorStop(0.78, 'rgba(255,255,255,0.16)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
    return new THREE.CanvasTexture(c);
  }

  private createLightPoolTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.38)');
    grad.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private renderFourthWallTexture(broken: boolean): void {
    const ctx = this.fourthWallCanvas.getContext('2d')!;
    const w = this.fourthWallCanvas.width;
    const h = this.fourthWallCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!broken) {
      // Intact glowing warm glass border
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(245, 178, 86, 0.04)');
      grad.addColorStop(1, 'rgba(245, 178, 86, 0.24)');
      ctx.fillStyle = grad;
      ctx.fillRect(10, 10, w - 20, h - 20);

      ctx.strokeStyle = 'rgba(245, 186, 98, 0.72)';
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      ctx.fillStyle = 'rgba(255, 224, 172, 0.92)';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('INVISIBLE FOURTH WALL • INTACT (REALISM)', w / 2, h / 2 + 11);
    } else {
      // Broken dashed cyan Brechtian boundary
      ctx.strokeStyle = 'rgba(92, 214, 255, 0.82)';
      ctx.lineWidth = 5;
      ctx.setLineDash([28, 18]);
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(130, 226, 255, 0.95)';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FOURTH WALL BROKEN • EPIC THEATER', w / 2, h / 2 + 11);
    }
    this.fourthWallTex.needsUpdate = true;
  }

  private renderProjectionBanner(headline: string, subline: string): void {
    const ctx = this.projectionCanvas.getContext('2d')!;
    const w = this.projectionCanvas.width;
    const h = this.projectionCanvas.height;

    ctx.fillStyle = '#111824';
    ctx.fillRect(0, 0, w, h);

    // Bold Brechtian cyan/amber accent bars
    ctx.fillStyle = '#54d2ff';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillStyle = '#f5a642';
    ctx.fillRect(0, h - 14, w, 14);

    ctx.fillStyle = '#54d2ff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PROJECTED SOCIAL FACT • EPIC THEATER', w / 2, 66);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(headline, w / 2, 158, w - 72);

    ctx.fillStyle = '#ffd185';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(subline, w / 2, 226, w - 72);

    this.projectionTex.needsUpdate = true;
  }

  private renderEaselPlacard(text: string): void {
    const ctx = this.easelPlacardCanvas.getContext('2d')!;
    const w = this.easelPlacardCanvas.width;
    const h = this.easelPlacardCanvas.height;
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a1e26';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#141821';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PLACARD', w / 2, 95);
    ctx.fillStyle = '#b83227';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(text, w / 2, 196, w - 64);
    this.easelPlacardTex.needsUpdate = true;
  }
}
