const img = document.getElementById("pet"); 
const divA = document.getElementById("divA");
img.src = "assets/LAIZY-02.png";

const images = [
  "assets/LAIZY-02.png",
  "assets/LAIZY-03.png",
  "assets/LAIZY-04.png",
  "assets/LAIZY-05.png"
];

let currentIndex = 0;

const imgElement = document.getElementById("pet");

function showNextImage() {
if (isDead || lives === 0) return;

  currentIndex = (currentIndex + 1) % images.length; // Loops back to 0 after the 4th image
  imgElement.src = images[currentIndex];
}
// imgElement.addEventListener("click", showNextImage);

// setInterval(showNextImage, 1000); // Change image every 1 second

let water = 100; // let allows value to change
// AI-suggested, applied by hand: lives / isDead / today (three-life rules)
let lives = Number(localStorage.getItem("laizyLives") ?? 3);
let isDead = false;
let today = new Date().toDateString();
// AI-written (Claude): queue for prompts sent while LAIZY is dead
let reviveLaizy = null; // AI-written (Claude): set when LAIZY dies, run when you click the dead LAIZY
let pendingPrompts = 0; // prompts that arrive during the 2-second death pause

// remember the water and previous prompt count
let savedWater = localStorage.getItem("laizyWater");
let lastCount = localStorage.getItem("laizyLastCount");

if (savedWater !== null) {
  water = Number(savedWater);
}

divA.textContent = "water: " + water + "%";

// AI-suggested, applied by hand: message listener below
// listen for prompt counts from the extension
window.addEventListener("message", function(event) {
  if (event.source !== window) return;
  if (event.origin !== window.location.origin) return;

  if (event.data && event.data.source === "laizy-extension") {
    console.log("LAIZY received:", event.data);
    let newCount = event.data.count;

    if (!Number.isSafeInteger(newCount) || newCount < 0) return;

    if (lastCount !== null) {
      let difference = newCount - Number(lastCount);

      if (difference > 0) {
        for (let i = 0; i < difference; i++) {
        useWater();
        }
      }
    }

    lastCount = String(newCount);
    localStorage.setItem("laizyLastCount", lastCount);
  }
});



// AI-suggested, applied by hand: updatePet, useWater, resetDemo, checkNewDay
function updatePet() {
  divA.textContent = "water: " + water + "%";
  // AI-written (Claude): next line
  showStateImage();

  let hearts = document.querySelectorAll(".heart");

  hearts.forEach(function(heart, i) {
    if (i < lives) {
      heart.classList.remove("lost");
    } else {
      heart.classList.add("lost");
    }
  });

  if (isDead || lives === 0) {
    imgElement.classList.add("pet-dead");
  } else {
    imgElement.classList.remove("pet-dead");
  }

  localStorage.setItem("laizyWater", water);
  localStorage.setItem("laizyLives", lives);
}

// AI-written (Claude): showStateImage below
// pick LAIZY's face from the water level
function showStateImage() {
  if (water >= 100) {
    imgElement.src = "assets/LAIZY-02.png"; // healthy
  } else if (water >= 75) {
    imgElement.src = "assets/LAIZY-03.png"; // thirsty
  } else if (water >= 50) {
    imgElement.src = "assets/LAIZY-04.png"; // dehydrated
  } else {
    imgElement.src = "assets/LAIZY-05.png"; // dying, and dead at 0 (gray fade)
  }
}

function useWater() {
  if (lives === 0) return;

  // AI-written (Claude): this if-block
  // dead but another LAIZY is coming: save this prompt for the new one
  if (isDead) {
    pendingPrompts = pendingPrompts + 1;
    return;
  }

  water = Math.max(0, water - 25);

  if (water === 0) {
    // lives = lives - 1; // unlimited LAIZYs: the body pile replaces the hearts
    isDead = true;
    // AI-written (Claude): next line
    addBody(); // one more body on the pile
    updatePet();

    // new LAIZY appears after 2 seconds
    if (lives > 0) {
      reviveLaizy = function() { // AI-written (Claude): was setTimeout, now waits for a click
        water = 100;
        isDead = false;
        updatePet();

        // AI-suggested (Claude): these 5 lines
        // apply any prompts sent during the pause
        let waiting = pendingPrompts;
        pendingPrompts = 0;
        for (let i = 0; i < waiting; i++) {
          useWater();
        }
      }; // (was: }, 3500); a 3.5-second timer)
    }
  } else {
    updatePet();
  }
}

function resetDemo() {
  water = 100;
  lives = 3;
  isDead = false;
  today = new Date().toDateString();

  localStorage.setItem("laizyDay", today);
  updatePet();
}

document.getElementById("resetButton").addEventListener("click", resetDemo);

// new day = new LAIZY and three lives
function checkNewDay() {
  let currentDay = new Date().toDateString();

  if (localStorage.getItem("laizyDay") !== currentDay) {
    resetDemo();
  }
}

checkNewDay();

// refreshed during the 2-second pause: start the next LAIZY instead of dying again
if (water === 0 && lives > 0) {
  water = 100;
}

updatePet();
setInterval(checkNewDay, 60000);


// AI-written (Claude): everything below (body pile)
// the pile of dead LAIZYs (Reset demo does not clear it)
let deadCount = Number(localStorage.getItem("laizyDeadCount") ?? 0);
const bodiesBox = document.getElementById("bodies"); // keep hold of the pile, even when it moves to the floating window

function addBody() {
  let body = document.createElement("img");
  body.src = "assets/LAIZY-05.png";
  body.className = "body";
  // a different tilt for each body (same every refresh, so the pile doesn't reshuffle)
  body.style.transform = "rotate(" + (60 + (deadCount * 97) % 150) + "deg)";

  // place it in a mountain: rows of 4, 3, 2, 1 (10 bodies), then a new mountain
  let place = deadCount % 10;
  let row = 0;
  let rowStart = 0;
  let rowSize = 4;
  while (place >= rowStart + rowSize) {
    rowStart = rowStart + rowSize;
    rowSize = rowSize - 1;
    row = row + 1;
  }
  let mountain = Math.floor(deadCount / 10);
  body.style.left = (mountain * 230 + (place - rowStart) * 50 + row * 25) + "px";
  body.style.bottom = (row * 40) + "px";

  bodiesBox.appendChild(body);

  deadCount = deadCount + 1;
  localStorage.setItem("laizyDeadCount", deadCount);
}

// bring back the saved bodies after a refresh
let savedBodies = deadCount;
deadCount = 0;
for (let i = 0; i < savedBodies; i++) {
  addBody();
}


// AI-written (Claude): floating LAIZY window that stays on top of other apps
// (Chrome "Document Picture-in-Picture")
document.getElementById("floatButton").addEventListener("click", async function() {
  let pip = await documentPictureInPicture.requestWindow({ width: 80, height: 120 });

  // same links, images and styles as this page
  let base = pip.document.createElement("base");
  base.href = location.href;
  pip.document.head.appendChild(base);
  let css = pip.document.createElement("link");
  css.rel = "stylesheet";
  css.href = "style.css";
  pip.document.head.appendChild(css);
  let small = pip.document.createElement("style");
  // closed: just a small LAIZY. open (after a click): LAIZY, water and the pile
  small.textContent =
    "body { text-align: center; margin: 4px; cursor: pointer; }" +
    "#pet { width: 120px; }" +
    "#bodies, #divA { display: none; }" +
    "body.open { text-align: left; margin: 8px; }" +
    "body.open #pet { width: 160px; }" +
    "body.open #divA { display: block; width: 160px; text-align: center; }" +
    "body.open #bodies { display: inline-block; zoom: 0.6; }";
  pip.document.head.appendChild(small);

  // move LAIZY, the body pile and the water into the small window
  let bodies = document.getElementById("bodies");
  pip.document.body.append(imgElement, bodies, divA);

  // click anywhere in the small window to open or close it
  pip.document.body.addEventListener("click", function() {
    // AI-written (Claude): open + dead LAIZY -> this click brings the new LAIZY
    if (isDead && reviveLaizy && pip.document.body.classList.contains("open")) {
      reviveLaizy();
      return;
    }
    pip.document.body.classList.toggle("open");
    if (pip.document.body.classList.contains("open")) {
      pip.resizeTo(340, 280);
    } else {
      pip.resizeTo(80, 120);
    }
  });

  // when the small window closes, put them back on the page
  pip.addEventListener("pagehide", function() {
    document.getElementById("hearts").before(imgElement, bodies, divA);
  });
});

// AI-written (Claude): on the main page, click the dead LAIZY to bring the new one
imgElement.addEventListener("click", function() {
  if (imgElement.ownerDocument === document && isDead && reviveLaizy) {
    reviveLaizy();
  }
});
