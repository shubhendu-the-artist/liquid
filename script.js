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
const { gsap, barba } = window;

const overlay = document.querySelector(".liquid-overlay");

const displacement = document.querySelector(
  "#liquid-displacement"
);

const noise = document.querySelector("#liquid-noise");

gsap.set(overlay, { yPercent: 100 });

barba.init({

  preventRunning: true,

  transitions: [

    {
      name: "liquid-transition",

      async leave(data) {


        const tl = gsap.timeline();

        tl.to(overlay, {
          yPercent: 0,
          duration: 0.8,
          ease: "power3.inOut"
        });

        tl.to(displacement, {
          attr: { scale: 100 },
          duration: 0.8,
          ease: "power2.inOut"
        }, "<");

        await tl;

      },

      async enter(data) {

        const tl = gsap.timeline();

        tl.to(displacement, {
          attr: { scale: 0 },
          duration: 0.7
        });


        tl.to(overlay, {
          yPercent: -100,
          duration: 1,
          ease: "power3.inOut"
        }, "-=0.3");

        tl.from(data.next.container, {
          opacity: 0,
          y: 30,
          duration: 0.7
        }, "-=0.6");
        await tl;

        gsap.set(overlay, { yPercent: 100 });

      }

    }

  ]

});


