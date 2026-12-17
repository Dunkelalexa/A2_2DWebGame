let canvas = document.getElementById("canvas");
let ctx = canvas.getContext('2d');

let pl = planck;

let world = new pl.World({
    gravity: pl.Vec2(0, -10)
});

let timeStep = 1 / 60;
let velocityIterations = 8;
let positionIterations = 3;

let scale = 30;

let levels = [];
let currentLevel = 0;
let score = 0;
let birdsRemaining = 3;
let isLevelOver = false;
let scoreAtLevelStart = score;
let pigs = [];
let boxes = [];
let dynamites = [];
let bird;
let birdLaunched = false;


//this function read the jsons saved 
async function loadLevels() {
    levels = [];
    const listRes = await fetch('/levels');
    const levelIds = await listRes.json();

    for (let i = 0; i < levelIds.length; i++) {
        const res = await fetch('/level/' + levelIds[i]);

        if (!res.ok) {
            console.log("Could not load level " + levelIds[i]);
            continue;                                               //if the level fails it goes to the next one
        }

        const level = await res.json();
        levels.push(level);
    }
}

//Drawing a line
let ground = world.createBody();
ground.createFixture(pl.Edge(pl.Vec2(-50, 0), pl.Vec2(50, 0)), {
    friction: 0.6
});


function initLevel(levelIndex) {
    for (let b = world.getBodyList(); b; b = b.getNext()) {
        if (b !== ground) {
            world.destroyBody(b);
        }
    }

    pigs = [];
    boxes = [];
    dynamites = [];
    isLevelOver = false;
    birdLaunched = false;
    birdsRemaining = 3;

    let level = levels[levelIndex];
    canvas.width = level.editorWidth;
    canvas.height = level.editorHeight;
    for (let i = 0; i < level.elements.length; i++) {
        const element = level.elements[i];

        // Convert from editor pixels (top-left, y down) to Planck meters (center, y up)
        const width = element.width / scale;
        const height = element.height / scale;
        const x = (element.x + element.width / 2) / scale;
        const y = (level.editorHeight - element.y - element.height / 2) / scale;

        if (element.type === "enemy") {
            pigs.push(new Pig(world, x, y, width / 2));
        } else if (element.type === "catapult") {
            const catapult = new Block(world, x, y, width, height, false);
            catapult.color = "#e8c45a";
            boxes.push(catapult);
            birdStartPos = pl.Vec2(x, y + height / 2 + 0.5);
        } else if (element.type === "platform") {
            const platform = new Block(world, x, y, width, height, true);
            platform.color = "#c9c9c9";
            boxes.push(platform);
        } else if (element.type === "column") {
            const column = new Block(world, x, y, width, height, true);
            column.color = "#a07ee0";
            boxes.push(column);
        } else if (element.type === "block") {
            boxes.push(new Block(world, x, y, width, height, true));
        } else if (element.type === "explosive") {
            dynamites.push(new Dynamite(world, x, y, width, height));
        }
    }

    createBird();
    
}


let birdStartPos = pl.Vec2(5, 5);
function createBird() {
    bird = new Bird(world, birdStartPos.x, birdStartPos.y);
}



let isMouseDown = false;
let mousePos = pl.Vec2(0, 0);
let launchVector = pl.Vec2(0, 0);

canvas.addEventListener('mousedown', function (e) {
    if (birdsRemaining > 0 && !birdLaunched) {
        let rect = canvas.getBoundingClientRect();
        let mouseX = (e.clientX - rect.left) / scale;
        let mouseY = (canvas.height - (e.clientY - rect.top)) / scale;
        let birdPos = bird.body.getPosition()
        let dist = pl.Vec2.distance(birdPos, pl.Vec2(mouseX, mouseY));
        if (dist < bird.radius) {
            isMouseDown = true;
        }
    }
});

canvas.addEventListener('mousemove', function (e) {
    if (isMouseDown) {
        let rect = canvas.getBoundingClientRect();
        let mouseX = (e.clientX - rect.left) / scale;
        let mouseY = (canvas.height - (e.clientY - rect.top)) / scale;
        mousePos = pl.Vec2(mouseX, mouseY);
        launchVector = pl.Vec2.sub(bird.body.getPosition(), mousePos);
    }
});


canvas.addEventListener('mouseup', function (e) {
    if (isMouseDown) {
        isMouseDown = false;
        bird.body.setLinearVelocity(pl.Vec2(0, 0));
        bird.body.setAngularVelocity(0);
        bird.body.applyLinearImpulse(launchVector.mul(5), bird.body.getWorldCenter(), true);
        birdLaunched = true;
        birdsRemaining--;
    }

    let resetButton = document.getElementById("reset-level");

    resetButton.addEventListener("click", function () {
        if (isLevelOver) return;

        score = scoreAtLevelStart;
        initLevel(currentLevel);
    });
});


function update() {
    world.step(timeStep, velocityIterations, positionIterations);

    dynamites = dynamites.filter(function (dynamite) {
        if (dynamite.body.shouldExplode) {
            explode(dynamite.body.getPosition());
            world.destroyBody(dynamite.body);
            return false;
        }

        return true;
    })

    pigs = pigs.filter(function (pig) {
        if (pig.body.isDestroyed) {
            world.destroyBody(pig.body);
            score += 100;
            return false;
        }
        return true;
    });

    if (pigs.length === 0 && !isLevelOver) {
        isLevelOver = true;
        setTimeout(function () {
            currentLevel++;
            if (currentLevel < levels.length) {
                alert("Level Complete");
                initLevel(currentLevel);
            }
            else {
                alert("You finished all the levels. Your final score is: " + score);
                currentLevel = 0;
                score = 0;
                initLevel(currentLevel);
            }
        }, 500);
    }

    if (birdLaunched) {
        let birdPos = bird.body.getPosition();
        if (birdPos.x > 50 || birdPos.y < -10 || (bird.body.getLinearVelocity().length() < 0.1 && !isMouseDown)) {
            if (birdsRemaining > 0) {
                createBird();
                birdLaunched = false;
            } else if (!isLevelOver) {
                isLevelOver = true;
                setTimeout(function () {
                    alert("Game Over");
                    score = scoreAtLevelStart;
                    initLevel(currentLevel);
                }, 500)
            }
        }
    }
}

let explosionRadius = 6;
let explosionForce = 45;

function explode(center) {
    for (let b = world.getBodyList(); b; b = b.getNext()) {         //goes through all the bodies in the world
        if (b.getType() === "static") continue;                     //it wont take into accoun the stativ elements like ground a catapult

        let bodyPos = b.getPosition();                              
        let distance = pl.Vec2.distance(center, bodyPos);           //how far is the body from the explosion

        if (distance === 0 || distance > explosionRadius) continue; //if is the same dynamite or if it is too far

        let direction = pl.Vec2.sub(bodyPos, center);               //outside force
        let strength = explosionForce * (1 - distance / explosionRadius);       //the explosion becomes less strong towards the outside of the radius
        b.applyLinearImpulse(direction.mul(strength / distance), b.getWorldCenter(), true);     //appkies the push

        if (b.isPig) {                                             //the pigs inside the explosion radius die
            b.isDestroyed = true;
        }
        if (b.isDynamite) {                                         //if there is another dynamite close explodes too
            b.shouldExplode = true;
        }
    }
}

world.on('post-solve', function (contact, impulse) {
    if (!impulse) return;

    let fixtureA = contact.getFixtureA();
    let fixtureB = contact.getFixtureB();
    let bodyA = fixtureA.getBody();
    let bodyB = fixtureB.getBody();

    function isStatic(body) {
        return body.getType() === "static";
    }

    if (bodyA.isPig || bodyB.isPig) {
        let pigBody = bodyA.isPig ? bodyA : bodyB;
        let otherBody = bodyA.isPig ? bodyB : bodyA;

        if (isStatic(otherBody)) return;

        let normalImpulse = impulse.normalImpulses[0];

        if (normalImpulse > 3.0) {
            pigBody.isDestroyed = true;
        }
    }

    if (bodyA.isDynamite || bodyB.isDynamite) {
        let dynamiteBody = bodyA.isDynamite ? bodyA : bodyB;
        let otherBody = bodyA.isDynamite ? bodyB : bodyA;

        if (isStatic(otherBody)) return;

        let normalImpulse = impulse.normalImpulses[0];

        if (normalImpulse > 4.0) {
             dynamiteBody.shouldExplode = true;
        }
    }
});

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.strokeStyle = '#004d40';
    ctx.lineWidth = 2;
    ctx.stroke();

    boxes.forEach(function (box) {
        box.draw(ctx, scale, canvas.height);
    });

    pigs.forEach(function (pig) {
        pig.draw(ctx, scale, canvas.height);
    });

    dynamites.forEach(function (dynamite) {
        dynamite.draw(ctx, scale, canvas.height);
    });

    if (bird) {
        bird.draw(ctx, scale, canvas.height);
    }

    if (isMouseDown) {
        let birdPos = bird.body.getPosition();
        ctx.beginPath();
        ctx.moveTo(birdPos.x * scale, canvas.height - birdPos.y * scale);
        ctx.lineTo(mousePos.x * scale, canvas.height - mousePos.y * scale);
        ctx.strokeStyle = '#9e9e9e';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.fillStyle = "#fff";
    ctx.font = "20px 'Share Tech Mono'";
    ctx.fillText("Level " + (currentLevel +1) + " / " + levels.length, 20,30);
    ctx.fillText("Score: " + score, 380, 30);
    ctx.fillText("Birds: " + birdsRemaining, 760, 30);
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

    async function startGame() {
        await loadLevels();
        initLevel(currentLevel);
        loop();
    }

    startGame();

//TODO: Beautify the game an the website (maybe images, maybe looking better pigs)
