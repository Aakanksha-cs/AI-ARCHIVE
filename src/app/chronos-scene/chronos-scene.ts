
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild
} from '@angular/core';

import * as THREE from 'three';

@Component({
  selector: 'app-chronos-scene',
  standalone: true,
  template: `<div #sceneContainer class="scene-container"></div>`,
  styles: [`
    :host {
      display: block;
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
    }

    .scene-container,
    .scene-container canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
  `]
})
export class ChronosScene implements AfterViewInit, OnDestroy {

  @ViewChild('sceneContainer')
  container!: ElementRef<HTMLDivElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;

  private animationId = 0;
  private resizeObserver?: ResizeObserver;
  private clock = new THREE.Clock();

  private outerRing!: THREE.Mesh;
  private innerRing!: THREE.Mesh;
  private detailRing!: THREE.Mesh;
  private gearRing!: THREE.Group;
  private energyRing!: THREE.Mesh;
  private portalLight!: THREE.PointLight;

  private particles!: THREE.Points;
  private particlePositions!: Float32Array;

  private pointer = new THREE.Vector2();
  private targetCameraX = 0;
  private targetCameraY = 0;

  private portalHover = false;
  private portalOpening = false;
  private portalOpenProgress = 0;

  private reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  ngAfterViewInit(): void {
    this.initScene();
    this.animate();

    this.resizeObserver = new ResizeObserver(() => {
      this.resizeScene();
    });

    this.resizeObserver.observe(this.container.nativeElement);

    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('chronos:portal-hover', this.onPortalHover);
    window.addEventListener('chronos:portal-open', this.onPortalOpen);
  }

  // INITIALISE SCENE

  private initScene(): void {
    const element = this.container.nativeElement;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#17130E');
    this.scene.fog = new THREE.FogExp2('#17130E', 0.022);

    this.camera = new THREE.PerspectiveCamera(
      48,
      element.clientWidth / element.clientHeight,
      0.1,
      100
    );

    this.camera.position.set(0, 0, 9);
    this.camera.lookAt(0, 0, -4);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });

    this.renderer.setSize(
      element.clientWidth,
      element.clientHeight
    );

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    element.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.AmbientLight('#C8AE83', 0.65));

    const warmLight = new THREE.PointLight('#D59B4E', 160, 24);
    warmLight.position.set(0, 2, -3);
    this.scene.add(warmLight);

    const sideLight = new THREE.PointLight('#A66A32', 75, 18);
    sideLight.position.set(-5, 1, -3);
    this.scene.add(sideLight);

    this.portalLight = new THREE.PointLight('#F3B95E', 100, 18);
    this.portalLight.position.set(0, 0, -3);
    this.scene.add(this.portalLight);

    this.createArchitecture();
    this.createPortal();
    this.createMechanicalDetails();
    this.createEnergyArcs();
    this.createParticles();
  }

  // TVA ARCHITECTURE

  private createArchitecture(): void {
    const pillarMaterial = new THREE.MeshStandardMaterial({
      color: '#30291F',
      metalness: 0.78,
      roughness: 0.36
    });

    const trimMaterial = new THREE.MeshStandardMaterial({
      color: '#76512D',
      metalness: 0.9,
      roughness: 0.24,
      emissive: '#422711',
      emissiveIntensity: 0.25
    });

    // Industrial floor

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(35, 40),
      new THREE.MeshStandardMaterial({
        color: '#28241D',
        metalness: 0.72,
        roughness: 0.32
      })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -3, -7);
    this.scene.add(floor);

    // Floor panel lines

    for (let i = -5; i <= 5; i++) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.012, 35),
        trimMaterial
      );

      line.position.set(i * 1.4, -2.985, -7);
      this.scene.add(line);
    }

    // Massive TVA pillars

    for (let i = 0; i < 7; i++) {
      const z = -i * 4.2;

      for (const x of [-5.4, 5.4]) {
        const pillar = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 9, 0.9),
          pillarMaterial
        );

        pillar.position.set(x, 1, z - 1);
        this.scene.add(pillar);

        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(0.035, 8.5, 0.95),
          trimMaterial
        );

        trim.position.set(
          x + (x < 0 ? 0.38 : -0.38),
          1,
          z - 1
        );

        this.scene.add(trim);
      }
    }

    // Ceiling

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(13, 0.6, 38),
      pillarMaterial
    );

    ceiling.position.set(0, 5, -8);
    this.scene.add(ceiling);

    // Suspended light fixtures

    for (let i = 0; i < 5; i++) {
      const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.08, 0.18),
        new THREE.MeshBasicMaterial({
          color: '#D5A05A'
        })
      );

      fixture.position.set(0, 4.62, -i * 5 - 1);
      this.scene.add(fixture);
    }
  }

  // TEMPORAL PORTAL

  private createPortal(): void {
    this.outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.16, 24, 160),
      new THREE.MeshStandardMaterial({
        color: '#A96D31',
        metalness: 0.92,
        roughness: 0.2,
        emissive: '#8B4E1C',
        emissiveIntensity: 0.8
      })
    );

    this.outerRing.position.set(0, 0, -4);
    this.scene.add(this.outerRing);

    this.innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.86, 0.045, 16, 160),
      new THREE.MeshBasicMaterial({
        color: '#FFD69A'
      })
    );

    this.innerRing.position.set(0, 0, -3.95);
    this.scene.add(this.innerRing);

    this.detailRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.025, 10, 160),
      new THREE.MeshBasicMaterial({
        color: '#B9894F'
      })
    );

    this.detailRing.position.set(0, 0, -4);
    this.scene.add(this.detailRing);

    // Portal interior

    const core = new THREE.Mesh(
      new THREE.CircleGeometry(1.82, 128),
      new THREE.MeshBasicMaterial({
        color: '#100D09'
      })
    );

    core.position.set(0, 0, -4.05);
    this.scene.add(core);

    // Mechanical inner disk

    const disk = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.72, 128),
      new THREE.MeshBasicMaterial({
        color: '#6E4927',
        side: THREE.DoubleSide
      })
    );

    disk.position.set(0, 0, -3.88);
    this.scene.add(disk);
  }

  // MECHANICAL GEAR DETAILS

  private createMechanicalDetails(): void {
    this.gearRing = new THREE.Group();

    const gearMaterial = new THREE.MeshStandardMaterial({
      color: '#987044',
      metalness: 0.92,
      roughness: 0.24,
      emissive: '#4B3017',
      emissiveIntensity: 0.3
    });

    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;

      const tooth = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.3, 0.13),
        gearMaterial
      );

      tooth.position.set(
        Math.cos(angle) * 2.4,
        Math.sin(angle) * 2.4,
        -4
      );

      tooth.rotation.z = angle;
      this.gearRing.add(tooth);
    }

    this.scene.add(this.gearRing);

    // Radial calibration markers

    const markerMaterial = new THREE.MeshBasicMaterial({
      color: '#E5B876'
    });

    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;

      const marker = new THREE.Mesh(
        new THREE.BoxGeometry(
          major ? 0.045 : 0.018,
          major ? 0.18 : 0.08,
          0.025
        ),
        markerMaterial
      );

      const radius = 2.78;

      marker.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        -3.9
      );

      marker.rotation.z = angle - Math.PI / 2;
      this.scene.add(marker);
    }
  }

  // GOLDEN TEMPORAL ENERGY

  private createEnergyArcs(): void {
    const arcMaterial = new THREE.MeshBasicMaterial({
      color: '#E5AC58',
      transparent: true,
      opacity: 0.8
    });

    this.energyRing = new THREE.Mesh(
      new THREE.TorusGeometry(
        2.95,
        0.018,
        8,
        120,
        Math.PI * 1.3
      ),
      arcMaterial
    );

    this.energyRing.position.set(0, 0, -4.1);
    this.scene.add(this.energyRing);
  }

  // ATMOSPHERIC PARTICLES

  private createParticles(): void {
    const count = 260;

    this.particlePositions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      this.particlePositions[i * 3] =
        (Math.random() - 0.5) * 17;

      this.particlePositions[i * 3 + 1] =
        (Math.random() - 0.5) * 11;

      this.particlePositions[i * 3 + 2] =
        -Math.random() * 27;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        this.particlePositions.slice(),
        3
      )
    );

    this.particles = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: '#D6A45D',
        size: 0.04,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true
      })
    );

    this.scene.add(this.particles);
  }

  // INTERACTION EVENTS

  private onPointerMove = (event: PointerEvent): void => {
    const rect = this.container.nativeElement.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    this.pointer.x =
      ((event.clientX - rect.left) / rect.width) * 2 - 1;

    this.pointer.y =
      -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.targetCameraX = this.pointer.x * 0.1;
    this.targetCameraY = this.pointer.y * 0.07;
  };

  private onPortalHover = (event: Event): void => {
    const customEvent = event as CustomEvent<boolean>;
    this.portalHover = customEvent.detail;
  };

  private onPortalOpen = (): void => {
    if (this.portalOpening) return;

    this.portalOpening = true;
  };

  // MAIN ANIMATION LOOP

  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);

    const elapsed = this.clock.getElapsedTime();
    const motion = this.reducedMotion.matches ? 0.15 : 1;

    // Portal opening progress

    if (this.portalOpening) {
      this.portalOpenProgress = Math.min(
        this.portalOpenProgress + 0.012,
        1
      );
    }

    const opening = this.portalOpenProgress;
    const speed = 1 + opening * 8;

    // Mechanical ring rotation

    this.outerRing.rotation.z = elapsed * 0.22 * speed * motion;
    this.innerRing.rotation.z = -elapsed * 0.12 * speed * motion;
    this.detailRing.rotation.z = elapsed * 0.035 * speed * motion;
    this.gearRing.rotation.z = -elapsed * 0.08 * speed * motion;
    this.energyRing.rotation.z = elapsed * 0.18 * speed * motion;

    // Portal energy pulse

    const pulse = Math.sin(elapsed * 1.5) * 10;
    const hoverBoost = this.portalHover ? 45 : 0;

    this.portalLight.intensity = THREE.MathUtils.lerp(
      this.portalLight.intensity,
      100 + pulse + hoverBoost + opening * 220,
      0.035
    );

    // Atmospheric particle movement

    const positions = this.particles.geometry.attributes[
      'position'
    ] as THREE.BufferAttribute;

    for (let i = 0; i < positions.count; i++) {
      const baseY = this.particlePositions[i * 3 + 1];

      positions.setY(
        i,
        baseY + Math.sin(elapsed * 0.3 + i) * 0.0005 * motion
      );
    }

    positions.needsUpdate = true;

    // Camera parallax

    this.camera.position.x = THREE.MathUtils.lerp(
      this.camera.position.x,
      this.targetCameraX,
      0.025
    );

    this.camera.position.y = THREE.MathUtils.lerp(
      this.camera.position.y,
      this.targetCameraY,
      0.025
    );

    this.camera.lookAt(0, 0, -4);

    this.renderer.render(this.scene, this.camera);
  };

  // RESPONSIVE CAMERA

  private resizeScene(): void {
    const element = this.container.nativeElement;

    const width = element.clientWidth;
    const height = element.clientHeight;

    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  // CLEANUP

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationId);

    this.resizeObserver?.disconnect();

    window.removeEventListener('pointermove', this.onPointerMove);

    window.removeEventListener(
      'chronos:portal-hover',
      this.onPortalHover
    );

    window.removeEventListener(
      'chronos:portal-open',
      this.onPortalOpen
    );

    this.scene?.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Points
      ) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(material => material.dispose());
      }
    });

    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}
