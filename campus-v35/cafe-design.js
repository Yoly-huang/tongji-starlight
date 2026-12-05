// Metres, proposed dimensions; origin is existing building coordinates.
export const cafeDesign = {
  "version":"2.0",
  "room":{"xmin":-8.3,"xmax":0.2,"zmin":-7.6,"zmax":-1.6,"height":3.79,"doorWidth":1.15,"doorX":-4.05},
  "counter":{"x":-1.48,"z":-4.6,"width":0.58,"length":4.8,"height":1.14},
  "shelf":{"frontX":-0.38,"depth":0.48,"length":5.65,"height":3.6},
  "armchair":{"width":0.83,"depth":0.78,"height":0.84,"seatHeight":0.45,"legHeight":0.18},
  "sofas":[[-5.9,-6.85,3.14159265],[-3.75,-6.85,3.14159265],[-7.4,-2.6,-1.57079633],[-5.65,-2.6,1.57079633]],
  "tables":[{"x":-6.6,"z":-4.8,"w":1.45,"d":0.8,"round":false},{"x":-4.4,"z":-4.5,"w":1,"d":1,"round":true},{"x":-2.95,"z":-3.35,"w":0.7,"d":0.7,"round":false},{"x":-2.95,"z":-5.05,"w":0.7,"d":0.7,"round":false}],
  "windows":{"centers":[-7.5,-4.5,-1.5],"width":1.05,"sill":0.12,"head":3.75},
  "materials":{"black":{"hex":"#242725","roughness":0.7},"oak":{"hex":"#c5ae87","roughness":0.65},"walnut":{"hex":"#886947","roughness":0.65},"white":{"hex":"#e7e2d5","roughness":0.48},"green":{"hex":"#286348","roughness":0.9},"fabric":{"hex":"#214e3c","roughness":0.93},"silver":{"hex":"#858783","roughness":0.4}},
  "notes":["位置和朝向以用户实拍及确认草图为依据","全部尺寸为建模建议值，非现场测量","HEX为基础色，不等同于灯光下的最终像素颜色"]
};
