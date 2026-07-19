import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";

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
      this.model = gltf.scene;
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        wireframe: true,
      });
      this.model.traverse((c) => {
        c.material = mat;
      });
      if (this.placeOnLoad) {
        this.add();
      }
    });
  };

  add() {
    this.scene.add(this.model);
    this.inScene = true;
  }

  remove() {
    this.scene.remove(this.model);
    this.inScene = false;
  }
}
