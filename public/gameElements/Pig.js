class Pig {
    constructor(world, x, y, radius) {
        this.radius = radius;
        this.body = world.createDynamicBody(pl.Vec2(x, y));
        this.body.createFixture(pl.Circle(this.radius), {
            density: 0.5,
            friction: 0.5,
            restitution: 0.3,
            userData: 'pig'

        });
        this.body.isPig = true;
    }

    draw(ctx, scale, canvasHeight) {
        let pigPos = this.body.getPosition();
        ctx.beginPath();
        ctx.arc(pigPos.x * scale, canvasHeight - pigPos.y * scale, this.radius * scale, 0, 2 * Math.PI);
        ctx.fillStyle = "#8bc34a";
        ctx.fill();
    }
}