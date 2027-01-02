// EDIT THIS FILE to change the menu, footer, courses and lessons.
const SITE = {
  name: "RGN Graphics",
  logo: "logo.png",
  nav: [["Home","index.html","home"],["Learn","learn/index.html","learn"],["Products","products/index.html","products"],["Research","research/index.html","research"],["About","about/index.html","about"]],
  footer: [["RGN Laboratory","https://rgnlabs.in"],["GitHub","https://github.com/RGN-Laboratory"],["Contact Us","https://rgnlabs.in/contact"],["Privacy Policy","https://rgnlabs.in/privacy-policy"],["Terms","https://rgnlabs.in/terms"],["Disclaimer","https://rgnlabs.in/disclaimer"],["Cookie Policy","https://rgnlabs.in/cookie-policy"],["Editorial Policy","https://rgnlabs.in/editorial-policy"]]
};
// Each lesson is ["file-name-without-.html", "Title"]. Order here = order on the site.
const COURSES = [
  {id:"ultimate-opengl", title:"Ultimate OpenGL", level:"Beginner", summary:"From graphics basics to your first OpenGL program.",
   lessons:[["chapter1","Chapter 1: Introduction to OpenGL"]]},
  {id:"opengl", title:"OpenGL basics", level:"Beginner", summary:"From an empty window to your first triangle.",
   lessons:[["window","Opening a window"],["triangle","Your first triangle"]]},
  {id:"shaders", title:"Shader programming", level:"Beginner", summary:"Write small programs that run on the GPU.",
   lessons:[["fragment","Fragment shaders"],["uniforms","Uniforms and animation"]]}
];
