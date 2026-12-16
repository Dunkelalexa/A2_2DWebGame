class Block {
    constructor(world, x, y, width, height, dynamic) {
        this.width = width;
        this.height = height;
        this.color = "#795548";

        let bodyDef = {
            position: pl.Vec2(x, y)
        };

        if (dynamic) {
            bodyDef.type = "dynamic";
        }

        this.body = world.createBody(bodyDef);

        this.body.createFixture(pl.Box(width / 2, height / 2), {
            density: 1.0,
            friction: 0.5,
            restitution: 0.1
        });
    }

    draw(ctx, scale, canvasHeight) {
        let position = this.body.getPosition();
        let angle = this.body.getAngle();

        ctx.save();
        ctx.translate(position.x * scale, canvasHeight - position.y * scale);
        ctx.rotate(-angle);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2 * scale, -this.height / 2 * scale, this.width * scale, this.height * scale);
        ctx.restore();
    }
}