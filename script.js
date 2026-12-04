    var birthdayData = {};
var candlesBlown = false;

// Prevent future dates
var today = new Date();
var todayString = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

document.getElementById("birthDate").max = todayString;


// Calculate age
function calculateAge(date) {

    var now = new Date();
    var age = now.getFullYear() - date.getFullYear();

    if (
        now.getMonth() < date.getMonth() ||
        (now.getMonth() === date.getMonth() &&
        now.getDate() < date.getDate())
    ) {
        age--;
    }

    var yearsDate = new Date(
        date.getFullYear() + age,
        date.getMonth(),
        date.getDate()
    );

    var remainingMonths =
        (now.getFullYear() - yearsDate.getFullYear()) * 12 +
        now.getMonth() - yearsDate.getMonth();

    var monthDate = new Date(yearsDate);
    monthDate.setMonth(monthDate.getMonth() + remainingMonths);

    if (monthDate > now) {
        remainingMonths--;
        monthDate = new Date(yearsDate);
        monthDate.setMonth(monthDate.getMonth() + remainingMonths);
    }

    var remainingDays = Math.floor(
        (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
        Date.UTC(monthDate.getFullYear(), monthDate.getMonth(), monthDate.getDate()))
        / 86400000
    );

    return {
        years: age,
        months: remainingMonths,
        days: remainingDays
    };
}


// Main celebration
function startCelebration() {

    var name = document.getElementById("personName").value.trim();
    var dob = document.getElementById("birthDate").value;
    var error = document.getElementById("error");

    error.innerText = "";

    if (!name || !dob) {
        error.innerText = "Please enter both name and date of birth.";
        return;
    }

    var parts = dob.split("-").map(Number);
    var birth = new Date(parts[0], parts[1] - 1, parts[2]);

    if (
        birth.getFullYear() !== parts[0] ||
        birth.getMonth() !== parts[1] - 1 ||
        birth.getDate() !== parts[2] ||
        birth > new Date(today.getFullYear(), today.getMonth(), today.getDate())
    ) {
        error.innerText = "Please enter a valid date of birth.";
        return;
    }

    var age = calculateAge(birth);

    var dayNames = [
        "Sunday", "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday"
    ];

    birthdayData = {
        name: name,
        dob: dob,
        age: age.years,
        day: dayNames[birth.getDay()],
        days: Math.floor(
            (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
            Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate()))
            / 86400000
        )
    };

    document.getElementById("displayName").innerText = name;
    document.getElementById("displayAge").innerText = age.years;

    document.getElementById("birthDay").innerText = birthdayData.day;
    document.getElementById("birthYear").innerText = birth.getFullYear();
    document.getElementById("lifeDays").innerText =
        birthdayData.days.toLocaleString();

    document.getElementById("wishText").innerHTML =
        "Dear <b>" + escapeHTML(name) + "</b>,<br><br>" +
        "Today is a beautiful reminder of how special you are. " +
        "May your journey ahead be filled with endless happiness, " +
        "success, peace, unforgettable memories and countless reasons to smile. " +
        "May every dream you carry in your heart find its way into reality. " +
        "Keep growing, keep shining and keep being amazing. " +
        "Wishing you a wonderful birthday and an extraordinary year ahead!";

    document.getElementById("entry").classList.add("hidden");
    document.getElementById("celebration").classList.remove("hidden");

    window.scrollTo(0, 0);

    candlesBlown = false;
    document.getElementById("cake").innerText = "🎂";
    document.getElementById("cake").classList.remove("off");
    document.getElementById("cakeMessage").innerText =
        "Tap the cake to blow out the candles!";

    launchConfetti();
    createBalloons();
}


// Safe HTML text
function escapeHTML(text) {
    return text.replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}


// Cake interaction
function blowCandles() {

    if (candlesBlown) return;

    candlesBlown = true;

    document.getElementById("cake").innerText = "🍰";
    document.getElementById("cake").classList.add("off");

    document.getElementById("cakeMessage").innerText =
        "Wish made! May it come true! ✨";

    launchConfetti();
}


// Balloons
function createBalloons() {

    var balloons = ["🎈", "🎈", "🎈", "🎈", "🎉"];

    for (var i = 0; i < 15; i++) {

        var balloon = document.createElement("div");

        balloon.className = "balloon";
        balloon.innerText = balloons[i % balloons.length];

        balloon.style.left = Math.random() * 95 + "%";
        balloon.style.animationDelay = Math.random() * 5 + "s";

        document.body.appendChild(balloon);

        setTimeout(function(element) {
            element.remove();
        }, 14000, balloon);
    }
}


// Confetti
var canvas = document.getElementById("confetti");
var ctx = canvas.getContext("2d");
var particles = [];
var animationRunning = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti() {

    for (var i = 0; i < 180; i++) {

        particles.push({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * canvas.height * 0.5,
            size: Math.random() * 8 + 3,
            speed: Math.random() * 5 + 2,
            rotation: Math.random() * 360,
            color: [
                "#ffd477", "#ff75ae",
                "#a58bff", "#ffffff", "#69e6cc"
            ][Math.floor(Math.random() * 5)]
        });
    }

    if (!animationRunning) {
        animationRunning = true;
        animateConfetti();
    }
}

function animateConfetti() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(function(p, index) {

        p.y += p.speed;
        p.rotation += 4;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);

        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);

        ctx.restore();

        if (p.y > canvas.height + 20) {
            particles.splice(index, 1);
        }
    });

    if (particles.length > 0) {
        requestAnimationFrame(animateConfetti);
    } else {
        animationRunning = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}


// Create shareable wish
function getWish() {

    return "🎉 HAPPY BIRTHDAY " + birthdayData.name.toUpperCase() +
        "! 🎂\n\n" +
        "You are now " + birthdayData.age + " years old!\n" +
        "You were born on a " + birthdayData.day + ".\n\n" +
        "May your life be filled with happiness, success, " +
        "peace and beautiful memories. Keep shining!\n\n" +
        "With best wishes,\nUMAR BIN RIAZ ✨";
}


// Copy wish
function copyWish() {

    navigator.clipboard.writeText(getWish())
        .then(function() {
            alert("Birthday wish copied successfully!");
        })
        .catch(function() {
            alert("Unable to copy. Please use the Share button.");
        });
}


// Share wish
function shareWish() {

    if (navigator.share) {

        navigator.share({
            title: "Happy Birthday " + birthdayData.name,
            text: getWish()
        }).catch(function() {});

    } else {
        copyWish();
    }
}


// Restart
function restart() {

    document.getElementById("celebration").classList.add("hidden");
    document.getElementById("entry").classList.remove("hidden");

    document.getElementById("personName").value = "";
    document.getElementById("birthDate").value = "";

    window.scrollTo(0, 0);
}
