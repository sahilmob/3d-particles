import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler";

export class Model {
  constructor(obj) {
    this.name = obj.name;
    this.file = obj.file;
    this.scene = obj.scene;
    this.inScene = false;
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

      const sampler = new MeshSurfaceSampler(this.mesh).build();
      const nunParticles = 10000;
      const geo = new THREE.BufferGeometry();
      const particlePosition = new Float32Array(nunParticles * 3);
      for (let i = 0; i < nunParticles; i++) {
        const newPosition = new THREE.Vector3();
        sampler.sample(newPosition);
        particlePosition.set(newPosition.toArray(), i * 3);
      }

      const pos = new THREE.BufferAttribute(particlePosition, 3, false);
      geo.setAttribute("position", pos);
      this.particles = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.02,
          color: 0xff0000,
        }),
      );
      if (this.placeOnLoad) {
        this.add();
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
