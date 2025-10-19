extends RigidBody2D

var velocity: Vector2 = Vector2.ZERO
var gravity: float = 300.0
var jump_force: float = -500.0

func _ready() -> void:
	set_physics_process(true)

func _physics_process(delta: float) -> void:
	# Apply gravity
	velocity.y += gravity * delta
	move_and_slide(velocity)

func jump() -> void:
	# Make the bird jump
	velocity.y = jump_force