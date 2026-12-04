
var universe = document.getElementById("universe");
var uctx = universe.getContext("2d");
var stars = [];

function resizeUniverse() {

    var ratio = Math.min(window.devicePixelRatio || 1, 2);

    universe.width = window.innerWidth * ratio;
    universe.height = window.innerHeight * ratio;

    universe.style.width = window.innerWidth + "px";
    universe.style.height = window.innerHeight + "px";

    uctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    stars = [];

    for (var i = 0; i < 100; i++) {
        stars.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            radius: Math.random() * 1.5 + .3,
            alpha: Math.random(),
            speed: Math.random() * .015 + .003
        });
    }
}

function animateUniverse() {

    uctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    stars.forEach(function(star) {

        star.alpha += star.speed;

        var opacity = (Math.sin(star.alpha) + 1) / 2;

        uctx.beginPath();
        uctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);

        uctx.fillStyle = "rgba(120,220,255," + opacity + ")";
        uctx.fill();
    });

    requestAnimationFrame(animateUniverse);
}

resizeUniverse();
window.addEventListener("resize", resizeUniverse);
animateUniverse();


// ----------------------------------
// SCREEN NAVIGATION
// ----------------------------------

function showScreen(id) {

    ["welcome", "inputScreen", "resultScreen"].forEach(function(screen) {
        document.getElementById(screen).classList.add("hidden");
    });

    document.getElementById(id).classList.remove("hidden");

    window.scrollTo({top: 0, behavior: "smooth"});
}

function openForm() {
    showScreen("inputScreen");
}

var currentBirthday = {};

var today = new Date();

function localDate(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

var todayInput = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

document.getElementById("dob").max = todayInput;


// ----------------------------------
// ACCURATE AGE CALCULATION
// ----------------------------------

function getAge(birth, now) {

    var years = now.getFullYear() - birth.getFullYear();

    var anniversary = new Date(
        now.getFullYear(),
        birth.getMonth(),
        birth.getDate()
    );

    // Handle Feb 29 birthdays in non-leap years
    if (birth.getMonth() === 1 && birth.getDate() === 29 &&
        anniversary.getMonth() !== 1) {
        anniversary = new Date(now.getFullYear(), 2, 0);
    }

    if (localDate(now) < localDate(anniversary)) {
        years--;
    }

    var monthDate = new Date(
        birth.getFullYear() + years,
        birth.getMonth(),
        birth.getDate()
    );

    if (birth.getMonth() === 1 && birth.getDate() === 29 &&
        monthDate.getMonth() !== 1) {
        monthDate = new Date(birth.getFullYear() + years, 2, 0);
    }

    var months =
        (now.getFullYear() - monthDate.getFullYear()) * 12 +
        now.getMonth() - monthDate.getMonth();

    var candidate = new Date(monthDate);
    candidate.setMonth(candidate.getMonth() + months);

    if (candidate > localDate(now)) {
        months--;
    }

    var finalDate = new Date(monthDate);
    finalDate.setMonth(finalDate.getMonth() + months);

    var days = Math.round(
        (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
         Date.UTC(finalDate.getFullYear(), finalDate.getMonth(), finalDate.getDate()))
        / 86400000
    );

    return {
        years: years,
        months: months,
        days: days
    };
}


// ----------------------------------
// BIRTHDAY COUNTDOWN
// ----------------------------------

function getNextBirthday(birth, now) {

    var year = now.getFullYear();

    function anniversary(y) {
        if (birth.getMonth() === 1 && birth.getDate() === 29) {
            var leap = new Date(y, 1, 29);
            return leap.getMonth() === 1
                ? leap
                : new Date(y, 2, 1);
        }

        return new Date(y, birth.getMonth(), birth.getDate());
    }

    var next = anniversary(year);

    if (localDate(next) < localDate(now)) {
        next = anniversary(year + 1);
    }

    return next;
}


// ----------------------------------
// GENERATE BIRTHDAY
// ----------------------------------

function generateBirthday() {

    var name = document.getElementById("name").value.trim();
    var dob = document.getElementById("dob").value;
    var error = document.getElementById("error");

    error.innerText = "";

    if (!name || !dob) {
        error.innerText = "Please complete both fields.";
        return;
    }

    var parts = dob.split("-").map(Number);

    var birth = new Date(parts[0], parts[1] - 1, parts[2]);

    if (
        birth.getFullYear() !== parts[0] ||
        birth.getMonth() !== parts[1] - 1 ||
        birth.getDate() !== parts[2] ||
        birth > localDate(new Date())
    ) {
        error.innerText = "Please enter a valid date of birth.";
        return;
    }

    var now = localDate(new Date());

    var age = getAge(birth, now);

    var daysAlive = Math.round(
        (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
         Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate()))
        / 86400000
    );

    var nextBirthday = getNextBirthday(birth, now);

    var remaining = Math.round(
        (Date.UTC(nextBirthday.getFullYear(), nextBirthday.getMonth(), nextBirthday.getDate()) -
         Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
        / 86400000
    );

    var weekdays = [
        "SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY",
        "THURSDAY", "FRIDAY", "SATURDAY"
    ];

    currentBirthday = {
        name: name,
        birth: birth,
        age: age,
        weekday: weekdays[birth.getDay()],
        daysAlive: daysAlive,
        remaining: remaining
    };

    document.getElementById("resultName").textContent = name;

    document.getElementById("years").textContent =
        String(age.years).padStart(2, "0");

    document.getElementById("ageDetails").textContent =
        age.months + " MONTHS  ·  " + age.days + " DAYS";

    document.getElementById("weekday").textContent =
        currentBirthday.weekday;

    document.getElementById("birthYear").textContent =
        birth.getFullYear();

    document.getElementById("daysAlive").textContent =
        daysAlive.toLocaleString();

    document.getElementById("countdown").textContent =
        remaining === 0 ? "TODAY IS YOUR BIRTHDAY!" :
        remaining + (remaining === 1 ? " DAY" : " DAYS");

    document.getElementById("gift").textContent = "🎁";
    document.getElementById("giftHint").textContent =
        "TAP TO UNLOCK YOUR SURPRISE";

    document.getElementById("message").classList.add("hidden");

    showScreen("resultScreen");

    launchCelebration();
}


// ----------------------------------
// OPEN INTERACTIVE GIFT
// ----------------------------------

function openGift() {

    var gift = document.getElementById("gift");
    var message = document.getElementById("message");

    if (!message.classList.contains("hidden")) {
        return;
    }

    gift.textContent = "✨";
    gift.style.transform = "scale(1.4) rotate(20deg)";

    document.getElementById("giftHint").textContent =
        "YOUR SURPRISE HAS BEEN UNLOCKED!";

    setTimeout(function() {

        gift.textContent = "🎉";
        gift.style.transform = "scale(1)";

        message.classList.remove("hidden");

        document.getElementById("wish").textContent =
            "Dear " + currentBirthday.name + ", " +
            "today is your special day! May your life be filled with " +
            "happiness, endless opportunities, good health, success and " +
            "beautiful memories. May every new chapter bring you closer " +
            "to your dreams. Never stop believing in yourself, never stop " +
            "growing and always keep shining. You deserve all the wonderful " +
            "things life has to offer. Have an absolutely amazing birthday!";

        launchCelebration();

        message.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }, 650);
}


// ----------------------------------
// CELEBRATION PARTICLES
// ----------------------------------

var canvas = document.getElementById("celebrationCanvas");
var ctx = canvas.getContext("2d");
var particles = [];
var confettiFrame = false;

function resizeConfetti() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

resizeConfetti();
window.addEventListener("resize", resizeConfetti);

function launchCelebration() {

    var colors = [
        "#00e5ff", "#9b6cff", "#ff4fbb",
        "#ffffff", "#ffe16b"
    ];

    for (var i = 0; i < 160; i++) {

        particles.push({
            x: Math.random() * window.innerWidth,
            y: -Math.random() * window.innerHeight,
            size: Math.random() * 6 + 2,
            speed: Math.random() * 4 + 2,
            drift: Math.random() * 3 - 1.5,
            rotation: Math.random() * 360,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    if (!confettiFrame) {
        confettiFrame = true;
        animateCelebration();
    }
}

function animateCelebration() {

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles.forEach(function(p) {

        p.y += p.speed;
        p.x += p.drift;
        p.rotation += 3;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);

        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.7);

        ctx.restore();
    });

    particles = particles.filter(function(p) {
        return p.y < window.innerHeight + 30;
    });

    if (particles.length) {
        requestAnimationFrame(animateCelebration);
    } else {
        confettiFrame = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
}


// ----------------------------------
// SHARE AND COPY
// ----------------------------------

function getBirthdayText() {

    return "HAPPY BIRTHDAY " + currentBirthday.name.toUpperCase() +
        "!\n\n" +
        "Your age: " + currentBirthday.age.years + " years, " +
        currentBirthday.age.months + " months and " +
        currentBirthday.age.days + " days.\n" +
        "Born on: " + currentBirthday.weekday + "\n" +
        "Birth year: " + currentBirthday.birth.getFullYear() + "\n\n" +
        "May your life always be full of happiness, success and beautiful memories.\n\n" +
        "With best wishes,\nUMAR BIN RIAZ";
}

function copyBirthday() {

    if (!currentBirthday.name) return;

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(getBirthdayText())
            .then(function() {
                alert("Birthday wish copied!");
            })
            .catch(function() {
                fallbackCopy();
            });
    } else {
        fallbackCopy();
    }
}

function fallbackCopy() {

    var area = document.createElement("textarea");
    area.value = getBirthdayText();

    document.body.appendChild(area);
    area.select();

    try {
        document.execCommand("copy");
        alert("Birthday wish copied!");
    } catch (e) {
        alert("Please copy the wish manually.");
    }

    area.remove();
}

function shareBirthday() {

    if (!currentBirthday.name) return;

    if (navigator.share) {

        navigator.share({
            title: "Birthday Universe",
            text: getBirthdayText(),
            url: window.location.href
        }).catch(function() {});

    } else {
        copyBirthday();
    }
}


// ----------------------------------
// RESTART
// ----------------------------------

function restart() {

    currentBirthday = {};
    document.getElementById("name").value = "";
    document.getElementById("dob").value = "";
    document.getElementById("error").innerText = "";

    particles = [];

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    showScreen("welcome");
}
