
varying vec3 vPosition;
uniform float uTime;
uniform float uScale;
attribute vec3 aRandomness;

void main(){
    vPosition = position;

    vec3 pos = position;
    pos.x += sin(uTime *  aRandomness.x * 4.) * 0.015;
    pos.y += cos(uTime *  aRandomness.y * 4.) * 0.015;
    pos.z += cos(uTime *  aRandomness.z * 4.) * 0.015;
    pos.x *= uScale + (sin(pos.y * 4. + uTime) * (1. - uScale));
    pos.y *= uScale + (sin(pos.z * 4. + uTime) * (1. - uScale));
    pos.z *= uScale + (sin(pos.x * 4. + uTime) * (1. - uScale));

    pos *= uScale;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = 8.0 / -mvPosition.z;
}