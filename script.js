let configurations = { "a": { "value": 1.37, "range": [0, 30] }, "b": { "value": -0.95, "range": [-1, 1] }, "zindex": { "value": -9996999, "range": [-9999999, 9999999] }, "aspect": { "value": 2.1605922439615344 }, "ignoreShapeAspect": { "value": true }, "shapePosition": { "value": { "x": 0, "y": 0 } }, "shapeScale": { "value": { "x": 0.5, "y": 0.5 } }, "shapeEdgeSoftness": { "value": 0, "range": [0, 0.5] }, "shapeRadius": { "value": 0, "range": [0, 2] }, "currentScroll": { "value": 0 }, "scrollLerp": { "value": 0.07 }, "gooey": { "value": true }, "infiniteGooey": { "value": true }, "growSize": { "value": 4, "range": [1, 15] }, "durationOut": { "value": 1, "range": [0.1, 5] }, "durationIn": { "value": 1, "range": [0.1, 5] }, "displaceAmount": { "value": 0.5 }, "masker": { "value": true }, "maskVal": { "value": 1.09, "range": [1, 5] }, "scrollType": { "value": 0 }, "geoVertex": { "range": [1, 64], "value": 1 }, "noEffectGooey": { "value": false }, "onMouse": { "value": 1 }, "noise_speed": { "value": 0, "range": [0, 10] }, "metaball": { "value": 0.21, "range": [0, 2], "_gsap": { "id": 1 } }, "discard_threshold": { "value": 0.52, "range": [0, 1] }, "antialias_threshold": { "value": 0.03, "range": [0, 0.1] }, "noise_height": { "value": 0.34, "range": [0, 2] }, "noise_scale": { "value": 15.27, "range": [0, 100] } }

Shery.imageEffect(".back", { style: 5, config: configurations, gooey: true });

const back = document.querySelector(".back");

document.addEventListener("mousemove", event => {
  if (!event.isTrusted) return;

  const isInteractive = event.target instanceof Element &&
    event.target.closest("a, button");

  if (isInteractive) {
    event.stopPropagation();
    // Shery uses a document mousemove raycast to turn its effect off.
    document.dispatchEvent(new MouseEvent("mousemove", {
      bubbles: true,
      clientX: -1,
      clientY: -1
    }));
  }
}, true);

const elems = document.querySelectorAll("#elem")

elems.forEach(function (elem) {
  const h1s = elem.querySelectorAll("h1");
  let index = 0;
  let loadText = false;

  if (!h1s.length) return;

  back.addEventListener("click", function () {
    if (!loadText) {
      loadText = true;
      const currentHeading = h1s[index];
      gsap.to(currentHeading, {
        top: '-=100%',
        ease: Expo.easeInOut,
        duration: 1,
        onComplete: function () {
          gsap.set(currentHeading, { top: "100%" })
          loadText = false
        }
      });

      index === h1s.length - 1 ? (index = 0) : index++

      gsap.to(h1s[index], {
        top: '-=100%',
        ease: Expo.easeInOut,
        duration: 1
      });
    }
  })
})

// Barba.js transition

/* =================================
   LIQUID PAGE TRANSITION
   BARBA + GSAP
================================= */

const blob = document.querySelector("#liquid-blob");
const overlay = document.querySelector(".liquid-transition");

const displacement = document.querySelector(
  "#liquid-displacement"
);

const noise = document.querySelector("#liquid-noise");


// Initial state
gsap.set(overlay, {
  autoAlpha: 0
});

gsap.set(blob, {
  attr: {
    r: 0
  }
});

gsap.set(displacement, {
  attr: {
    scale: 0
  }
});


// Liquid transition settings
const settings = {
  duration: 1.2,
  maxRadius: 120,
  distortion: 85,
  color: "#b9ff36"
};


// Keep liquid color consistent
blob.setAttribute("fill", settings.color);


// ---------------------------------
// LEAVE ANIMATION
// ---------------------------------

function liquidLeave() {

  const tl = gsap.timeline();

  tl.set(overlay, {
    autoAlpha: 1
  });

  // Expand liquid blob
  tl.to(blob, {
    attr: {
      r: settings.maxRadius
    },
    duration: settings.duration,
    ease: "power3.inOut"
  });

  // Increase liquid distortion
  tl.to(displacement, {
    attr: {
      scale: settings.distortion
    },
    duration: settings.duration,
    ease: "power2.inOut"
  }, "<");

  // Animate noise frequency
  tl.to(noise, {
    attr: {
      baseFrequency: "0.025 0.04"
    },
    duration: settings.duration,
    ease: "power2.inOut"
  }, "<");

  return tl;
}


// ---------------------------------
// ENTER ANIMATION
// ---------------------------------

function liquidEnter() {

  const tl = gsap.timeline();

  // Contract liquid blob
  tl.to(blob, {
    attr: {
      r: 0
    },
    duration: settings.duration,
    ease: "power3.inOut"
  });

  // Remove distortion
  tl.to(displacement, {
    attr: {
      scale: 0
    },
    duration: settings.duration,
    ease: "power2.out"
  }, "<");

  // Reset noise
  tl.to(noise, {
    attr: {
      baseFrequency: "0.012 0.018"
    },
    duration: settings.duration,
    ease: "power2.out"
  }, "<");

  // Hide overlay after animation
  tl.set(overlay, {
    autoAlpha: 0
  });

  return tl;
}


// ---------------------------------
// BARBA INITIALIZATION
// ---------------------------------

barba.init({

  preventRunning: true,

  transitions: [

    {
      name: "liquid-transition",

      async leave() {
        await liquidLeave();
      },

      async enter() {
        await liquidEnter();
      }

    }

  ]

});


