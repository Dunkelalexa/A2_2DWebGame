class Bird {
    constructor(world, x, y) {
        this.radius = 0.5;
        this.body = world.createDynamicBody(pl.Vec2(x, y));
        this.body.createFixture(pl.Circle(this.radius), {
            density: 1.5,
            friction: 0.5,
            restitution: 0.5
        });
    }

    draw(ctx, scale, canvasHeight) {
        let birdPos = this.body.getPosition();
        ctx.beginPath();
        ctx.arc(birdPos.x * scale, canvasHeight - birdPos.y * scale, this.radius * scale, 0, 2 * Math.PI);
        ctx.fillStyle = "#f44336";
        ctx.fill();
    }
}