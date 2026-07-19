import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler";
import vertexShader from "./shader/vertexShader.glsl";
import fragmentShader from "./shader/fragmentShader.glsl";

export class Model {
  constructor(obj) {
    this.name = obj.name;
    this.file = obj.file;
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
      const nunParticles = 10000;
      const geo = new THREE.BufferGeometry();
      const particlePosition = new Float32Array(nunParticles * 3);
      const start = performance.now();
      const newPosition = new THREE.Vector3();
      for (let i = 0; i < nunParticles; i++) {
        sampler.sample(newPosition);
        particlePosition.set(newPosition.toArray(), i * 3);
      }
      const end = performance.now();

      const pos = new THREE.BufferAttribute(particlePosition, 3, false);
      geo.setAttribute("position", pos);
      this.particles = new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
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
    this.scene.add(this.particles);
    this.inScene = true;
  }

  remove() {
    this.scene.remove(this.particles);
    this.inScene = false;
  }
}
