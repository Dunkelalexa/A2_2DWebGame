class Dynamite {
	constructor(world, x, y, width, height) {
		this.width = width;
		this.height = height;
		this.color = "#e0843d";

		this.body = world.createDynamicBody(pl.Vec2(x, y));
		this.body.createFixture(pl.Box(width / 2, height / 2), {
			density: 1.0,
			friction: 0.5,
			restitution: 0.1
		});
		this.body.isDynamite = true;
		this.image = new Image();
		this.image.src = "images/bomb.png";
	}

	draw(ctx, scale, canvasHeight) {
		let position = this.body.getPosition();
		let angle = this.body.getAngle();

		ctx.save();
		ctx.translate(position.x * scale, canvasHeight -position.y * scale);
		ctx.rotate(-angle);
		ctx.fillStyle = this.color;
		ctx.drawImage(this.image, -this.width / 2 * scale, -this.height / 2 * scale, this.width * scale, this.height * scale);
		ctx.restore();

	}
}
