class Bird {
    constructor(world, x, y) {
        this.radius = 0.5;
        this.body = world.createDynamicBody(pl.Vec2(x, y));
        this.body.createFixture(pl.Circle(this.radius), {
            density: 1.5,
            friction: 0.5,
            restitution: 0.5
        });

        this.image = new Image();
        this.image.src = "images/hud_player_pink.png";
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