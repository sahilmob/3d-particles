import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler";
import vertexShader from "./shader/vertexShader.glsl";
import fragmentShader from "./shader/fragmentShader.glsl";
import gsap from "gsap";

let initial = true;

export class Model {
  constructor(obj) {
    this.name = obj.name;
    this.file = obj.file;
    this.background = obj.bg;
    this.scene = obj.scene;
    this.inScene = false;
    this.color1 = obj.color1;
    this.color2 = obj.color2;
    this.placeOnLoad = obj.placeOnLoad ?? false;
    this.init(obj.scene);
  }

  init = (scene) => {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("./draco/");
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);
    gltfLoader.load(this.file, (gltf) => {
      this.mesh = gltf.scene.children[0];
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        wireframe: true,
      });

      this.geometry = this.mesh.geometry;

      console.log(this.mesh);

      const sampler = new MeshSurfaceSampler(this.mesh).build();
      const numParticles = 10000;
      const geo = new THREE.BufferGeometry();
      const particlePosition = new Float32Array(numParticles * 3);
      const particleRandomness = new Float32Array(numParticles * 3);
      const start = performance.now();
      const newPosition = new THREE.Vector3();
      for (let i = 0; i < numParticles; i++) {
        sampler.sample(newPosition);
        particlePosition.set(newPosition.toArray(), i * 3);
        particleRandomness.set(
          [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1],
          i * 3,
        );
      }
      const end = performance.now();

      const pos = new THREE.BufferAttribute(particlePosition, 3, false);
      const randomness = new THREE.BufferAttribute(
        particleRandomness,
        3,
        false,
      );
      geo.setAttribute("position", pos);
      geo.setAttribute("aRandomness", randomness);
      this.particles = new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uScale: {
              value: 0.0,
            },
            uTime: { value: 0.0 },
            uColor1: { value: new THREE.Color(this.color1) },
            uColor2: { value: new THREE.Color(this.color2) },
          },
          depthTest: false,
          depthWrite: false,
          transparent: true,
          blending: THREE.AdditiveBlending,
        }),
      );
      if (this.placeOnLoad) {
        this.add();
        console.log(end - start);
      }
    });
  };

  add() {
    if (this.inScene) return;
    this.scene.add(this.particles);
    gsap.to(this.particles.material.uniforms.uScale, {
      value: 1,
      delay: initial ? 0.0 : 0.5,
      duration: 0.8,
      ease: "power3.out",
    });
    gsap.fromTo(
      this.particles.rotation,
      {
        y: Math.PI,
      },
      {
        y: 0,
        duration: 0.8,
        ease: "power3.out",
      },
    );
    gsap.to("body", {
      background: this.background,
      duration: 0.8,
    });
    initial = false;
    this.inScene = true;
  }

  remove() {
    gsap.to(this.particles.material.uniforms.uScale, {
      value: 0,
      duration: 0.8,
      ease: "power3.out",
      onComplete: () => {
        this.scene.remove(this.particles);
        this.inScene = false;
      },
    });

    gsap.to(this.particles.rotation, {
      y: Math.PI,
      duration: 0.8,
      ease: "power3.out",
    });
  }
}
