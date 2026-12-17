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
        this.image = new Image();
        this.image.src = "images/barnacle_attack_b.png";
    }

    draw(ctx, scale, canvasHeight) {
        let position = this.body.getPosition();
        let angle = this.body.getAngle();
        let size = this.radius * 2 * scale;

        ctx.save();
        ctx.translate(position.x * scale, canvasHeight - position.y * scale);
        ctx.rotate(-angle);
        ctx.drawImage(this.image, -size / 2, -size / 2, size, size);
        ctx.restore();
    }
}