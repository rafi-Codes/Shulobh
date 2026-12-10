"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import * as THREE from "three";
import { useCallback, useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface HubDeliveryStep {
  title: string;
  description: string;
}

export interface HubDeliveryProps {
  steps: readonly HubDeliveryStep[];
  canvasLabel: string;
  legendHub: string;
  legendHomes: string;
  progressLabel: string;
  onScrollComplete: () => void;
}

type House = {
  body: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  material: THREE.MeshStandardMaterial;
  curve: THREE.QuadraticBezierCurve3;
  x: number;
  z: number;
};

const HOUSE_COUNT = 20;
const CURVE_SEGMENTS = 24;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);
const stepIcons = [PackageCheck, ShieldCheck, CheckCircle2, Truck] as const;

function StepCards({ steps }: { steps: readonly HubDeliveryStep[] }) {
  return (
    <div className="hub-delivery-step-grid">
      {steps.map((step, index) => {
        const Icon = stepIcons[index];
        return (
          <article
            className="card step-card hub-delivery-step"
            data-journey-step
            data-active={index === 0}
            key={step.title}
          >
            <span className="pill">0{index + 1}</span>
            {Icon && (
              <div className="hub-delivery-step-icon" aria-hidden="true">
                <Icon size={24} />
              </div>
            )}
            <h3 className="card-title">{step.title}</h3>
            <p className="muted">{step.description}</p>
          </article>
        );
      })}
    </div>
  );
}

export function HubDelivery({
  steps,
  canvasLabel,
  legendHub,
  legendHomes,
  progressLabel,
  onScrollComplete,
}: HubDeliveryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const progress = useRef({ value: 0 });
  const completionReported = useRef(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const reportScrollComplete = useCallback(() => {
    if (completionReported.current) return;
    completionReported.current = true;
    onScrollComplete();
  }, [onScrollComplete]);

  useEffect(() => {
    if (sceneFailed) reportScrollComplete();
  }, [reportScrollComplete, sceneFailed]);

  useEffect(() => {
    if (sceneFailed) return;

    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;

    let scene: THREE.Scene | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let animationFrame = 0;
    let failureTimeout = 0;
    let visible = false;
    let disposed = false;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerTarget = new THREE.Vector2();
    const roofRotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4);
    const identityRotation = new THREE.Quaternion();
    const instanceScale = new THREE.Vector3();
    const instancePosition = new THREE.Vector3();
    const parcelPosition = new THREE.Vector3();
    const instanceTransform = new THREE.Matrix4();

    const cleanup = () => {
      disposed = true;
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      if (failureTimeout) window.clearTimeout(failureTimeout);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      themeObserver?.disconnect();
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      colorScheme.removeEventListener("change", applyTheme);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);

      if (scene) {
        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
            geometries.add(object.geometry);
            const objectMaterials = Array.isArray(object.material)
              ? object.material
              : [object.material];
            objectMaterials.forEach((material) => materials.add(material));
          }
        });
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
      }

      if (renderer) {
        renderer.renderLists.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (window.innerWidth < 600 || !rootGroup) return;
      const bounds = stage.getBoundingClientRect();
      pointerTarget.x = clamp((event.clientY - bounds.top) / bounds.height) * 2 - 1;
      pointerTarget.y = (clamp((event.clientX - bounds.left) / bounds.width) * 2 - 1);
    };
    const onPointerLeave = () => {
      pointerTarget.set(0, 0);
    };

    let rootGroup: THREE.Group | null = null;
    const applyTheme = () => {
      if (!scene || !renderer || !roofMaterial || !groundMaterial || !lineMaterial ||
          !hubMaterial || !parcelMaterial || !ambientLight || !directionalLight) return;

      const root = document.documentElement;
      const dark = root.classList.contains("dark") || root.dataset.theme === "dark";
      const tokenColor = (name: string, fallback: string) => {
        const value = getComputedStyle(root).getPropertyValue(name).trim();
        return new THREE.Color(value || fallback);
      };
      const primary = tokenColor(dark ? "--color-logo-primary" : "--color-brand", dark ? "#a1f4c1" : "#134e4a");
      const roofColor = primary.clone().multiplyScalar(dark ? 0.7 : 1);
      const accent = tokenColor("--color-warm", dark ? "#d9d0ac" : "#b45309");
      const lines = tokenColor(dark ? "--color-input-border" : "--color-divider", dark ? "#44815d" : "#cbd5e1");
      const body = tokenColor(dark ? "--color-brand-subtle" : "--color-surface", dark ? "#2e5b41" : "#ffffff");

      roofMaterial.color.copy(roofColor);
      lineMaterial.color.copy(lines);
      groundMaterial.color.copy(lines);
      hubMaterial.color.copy(accent);
      hubMaterial.emissive.copy(accent).multiplyScalar(0.08);
      parcelMaterial.color.copy(accent);
      houses.forEach((house) => {
        house.material.color.copy(body);
        house.material.emissive.copy(roofColor);
      });
      ambientLight.intensity = dark ? 0.55 : 0.8;
      directionalLight.intensity = dark ? 0.5 : 0.8;
      if (renderer.domElement) renderer.domElement.dataset.themeMode = dark ? "dark" : "light";
      if (visible || reducedMotion) renderScene(performance.now());
    };

    let roofMaterial: THREE.MeshStandardMaterial | null = null;
    let groundMaterial: THREE.MeshBasicMaterial | null = null;
    let lineMaterial: THREE.LineBasicMaterial | null = null;
    let hubMaterial: THREE.MeshStandardMaterial | null = null;
    let parcelMaterial: THREE.MeshBasicMaterial | null = null;
    let ambientLight: THREE.AmbientLight | null = null;
    let directionalLight: THREE.DirectionalLight | null = null;
    let houses: House[] = [];
    let roofInstances: THREE.InstancedMesh | null = null;
    let parcelInstances: THREE.InstancedMesh | null = null;
    let lineGeometry: THREE.BufferGeometry | null = null;
    let hub: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial> | null = null;
    let camera: THREE.PerspectiveCamera | null = null;

    const renderScene = (time: number) => {
      if (!renderer || !scene || !camera || !rootGroup || !roofInstances || !parcelInstances ||
          !lineGeometry || !hub || !houses.length) return;

      const value = clamp(progress.current.value);
      const intro = clamp(value / 0.25);
      const lineProgress = clamp((value - 0.25) / 0.25);
      const orbit = clamp((value - 0.75) / 0.25) * (Math.PI / 3);
      const mobile = window.innerWidth < 600;
      const cameraDistance = mobile ? 19 : 13;

      rootGroup.rotation.x += (-pointerTarget.x * 0.15 - rootGroup.rotation.x) * 0.06;
      rootGroup.rotation.y += (-pointerTarget.y * 0.3 - rootGroup.rotation.y) * 0.06;
      camera.position.set(
        Math.sin(orbit) * cameraDistance,
        (mobile ? 10 : 9) - clamp((value - 0.75) / 0.25) * 1.2,
        Math.cos(orbit) * cameraDistance,
      );
      camera.lookAt(0, 0, 0);
      const hubPulse = 1 + Math.sin(time * 0.0015) * 0.018;
      hub.scale.set(hubPulse, 1, hubPulse);

      houses.forEach((house, index) => {
        const stagger = (index / HOUSE_COUNT) * 0.035;
        const houseScale = easeOut(clamp((intro - stagger) / (1 - stagger)));
        const flightStart = 0.5 + (index / (HOUSE_COUNT - 1)) * 0.04;
        const flightProgress = clamp((value - flightStart) / 0.21);
        const deliveryGlow = clamp((flightProgress - 0.88) / 0.12);
        const pulse = 1 + Math.sin(deliveryGlow * Math.PI) * 0.12;
        const bodyScale = houseScale * pulse;

        house.body.position.set(house.x, 0.25 * bodyScale, house.z);
        house.body.scale.setScalar(bodyScale);
        house.material.emissiveIntensity = deliveryGlow * 0.9;

        const roofScale = houseScale * pulse;
        instanceScale.setScalar(roofScale);
        instancePosition.set(house.x, 0.7 * roofScale, house.z);
        instanceTransform.compose(
          instancePosition,
          roofRotation,
          instanceScale,
        );
        roofInstances?.setMatrixAt(index, instanceTransform);

        const parcelVisible = value >= flightStart && flightProgress < 1;
        const parcelScale = parcelVisible ? 0.12 : 0;
        house.curve.getPoint(flightProgress, parcelPosition);
        instanceScale.setScalar(parcelScale);
        instanceTransform.compose(parcelPosition, identityRotation, instanceScale);
        parcelInstances?.setMatrixAt(index, instanceTransform);
      });

      roofInstances.instanceMatrix.needsUpdate = true;
      parcelInstances.instanceMatrix.needsUpdate = true;
      lineGeometry.setDrawRange(0, Math.floor(lineProgress * HOUSE_COUNT * CURVE_SEGMENTS) * 2);
      renderer.render(scene, camera);
    };

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        progress.current.value = 1;
        if (animationFrame) window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        renderScene(performance.now());
      } else if (visible && !animationFrame) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const animate = (time: number) => {
      animationFrame = 0;
      if (disposed || reducedMotion || !visible) return;
      renderScene(time);
      animationFrame = window.requestAnimationFrame(animate);
    };

    try {
      scene = new THREE.Scene();
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 600 ? 1.5 : 2));
      renderer.domElement.setAttribute("role", "img");
      renderer.domElement.setAttribute("aria-label", canvasLabel);
      renderer.domElement.dataset.themeMode = "light";
      host.appendChild(renderer.domElement);

      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 9, 13);
      rootGroup = new THREE.Group();
      scene.add(rootGroup);

      ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(6, 12, 8);
      scene.add(ambientLight, directionalLight);

      const groundGeometry = new THREE.CircleGeometry(7, 64);
      groundMaterial = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.35 });
      const ground = new THREE.Mesh(groundGeometry, groundMaterial);
      ground.rotation.x = -Math.PI / 2;
      rootGroup.add(ground);

      const bodyGeometry = new THREE.BoxGeometry(0.7, 0.5, 0.7);
      const roofGeometry = new THREE.ConeGeometry(0.6, 0.4, 4);
      roofMaterial = new THREE.MeshStandardMaterial({ color: 0x134e4a, roughness: 0.82 });
      roofInstances = new THREE.InstancedMesh(roofGeometry, roofMaterial, HOUSE_COUNT);
      roofInstances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      rootGroup.add(roofInstances);

      houses = Array.from({ length: HOUSE_COUNT }, (_, index) => {
        const angle = index * 2.399;
        const radius = 2.2 + Math.sqrt(index) * 0.75;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const material = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x134e4a,
          emissiveIntensity: 0,
          roughness: 0.9,
        });
        const body = new THREE.Mesh(bodyGeometry, material);
        body.position.set(x, 0.25, z);
        rootGroup?.add(body);
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(x / 2, 2.2 + radius * 0.2, z / 2),
          new THREE.Vector3(x, 0.9, z),
        );
        return { body, material, curve, x, z };
      });

      const linePositions: number[] = [];
      houses.forEach((house) => {
        const points = house.curve.getPoints(CURVE_SEGMENTS);
        for (let pointIndex = 0; pointIndex < CURVE_SEGMENTS; pointIndex += 1) {
          const point = points[pointIndex];
          const nextPoint = points[pointIndex + 1];
          if (point && nextPoint) {
            linePositions.push(point.x, point.y, point.z, nextPoint.x, nextPoint.y, nextPoint.z);
          }
        }
      });
      lineGeometry = new THREE.BufferGeometry();
      lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
      lineGeometry.setDrawRange(0, 0);
      lineMaterial = new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.65 });
      rootGroup.add(new THREE.LineSegments(lineGeometry, lineMaterial));

      hubMaterial = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7, emissive: 0xb45309 });
      hub = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), hubMaterial);
      hub.position.y = 0.45;
      rootGroup.add(hub);

      parcelMaterial = new THREE.MeshBasicMaterial({ color: 0xb45309 });
      parcelInstances = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), parcelMaterial, HOUSE_COUNT);
      parcelInstances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      rootGroup.add(parcelInstances);

      const resize = () => {
        if (!renderer || !camera) return;
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 600 ? 1.5 : 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (reducedMotion) renderScene(performance.now());
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (!visible) {
          if (animationFrame) window.cancelAnimationFrame(animationFrame);
          animationFrame = 0;
          return;
        }
        renderScene(performance.now());
        if (!reducedMotion && !animationFrame) {
          animationFrame = window.requestAnimationFrame(animate);
        }
      }, { threshold: 0 });
      visibilityObserver.observe(stage);

      themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
      colorScheme.addEventListener("change", applyTheme);
      motionPreference.addEventListener("change", onMotionPreferenceChange);
      stage.addEventListener("pointermove", onPointerMove);
      stage.addEventListener("pointerleave", onPointerLeave);
      applyTheme();
      if (reducedMotion) {
        progress.current.value = 1;
        renderScene(performance.now());
      }
    } catch (error) {
      cleanup();
      if (!(error instanceof Error) || !/webgl|context/i.test(error.message)) throw error;
      console.error("Unable to initialize the delivery illustration; using the static steps.", error);
      failureTimeout = window.setTimeout(() => setSceneFailed(true), 0);
    }

    return cleanup;
  }, [canvasLabel, sceneFailed]);

  useGSAP(() => {
    const root = sectionRef.current;
    const stage = stageRef.current;
    if (!root || !stage || sceneFailed) return;

    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-journey-step]"));
    const updateIndicators = (value: number) => {
      const normalized = clamp(value);
      const activeIndex = Math.min(cards.length - 1, Math.floor(normalized * cards.length));
      cards.forEach((card, index) => {
        card.dataset.active = String(index === activeIndex);
      });
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${normalized})`;
      }
      progressBarRef.current?.setAttribute("aria-valuenow", String(Math.round(normalized * 100)));
    };
    const setProgress = (value: number) => {
      progress.current.value = clamp(value);
      updateIndicators(progress.current.value);
    };
    const media = gsap.matchMedia();
    let refreshFrame = 0;
    let active = true;

    media.add(
      {
        reduced: "(prefers-reduced-motion: reduce)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (context.conditions?.reduced) {
          setProgress(1);
          reportScrollComplete();
          root.removeAttribute("data-scroll-ready");
          return;
        }

        root.dataset.scrollReady = "true";
        setProgress(0);
        const tween = gsap.to(progress.current, {
          value: 1,
          ease: "none",
          onUpdate: () => {
            const value = progress.current.value;
            updateIndicators(value);
            if (value >= 1) reportScrollComplete();
          },
          scrollTrigger: {
            trigger: stage,
            pin: stage,
            scrub: 1,
            start: "top top+=80",
            end: "+=250%",
            anticipatePin: 1,
            onUpdate: () => {
              const value = progress.current.value;
              updateIndicators(value);
              if (value >= 1) reportScrollComplete();
            },
          },
        });
        refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
        document.fonts?.ready.then(() => {
          if (active) ScrollTrigger.refresh();
        });

        return () => {
          if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
          tween.scrollTrigger?.kill();
          tween.kill();
          root.removeAttribute("data-scroll-ready");
        };
      },
    );

    return () => {
      active = false;
      media.revert();
      ScrollTrigger.refresh();
    };
  }, { scope: sectionRef, dependencies: [reportScrollComplete, sceneFailed], revertOnUpdate: true });

  if (sceneFailed) {
    return (
      <div ref={sectionRef} className="hub-delivery-fallback">
        <StepCards steps={steps} />
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="hub-delivery">
      <div ref={stageRef} className="hub-delivery-stage">
        <div ref={canvasHostRef} className="hub-delivery-canvas" />
        <div className="hub-delivery-legend" aria-hidden="true">
          <span><i className="hub-delivery-legend-hub" />{legendHub}</span>
          <span><i className="hub-delivery-legend-home" />{legendHomes}</span>
        </div>
        <div
          ref={progressBarRef}
          className="hub-delivery-progress"
          role="progressbar"
          aria-label={progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <div ref={progressFillRef} className="hub-delivery-progress-fill" />
        </div>
        <StepCards steps={steps} />
      </div>
    </div>
  );
}
