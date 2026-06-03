# Description
As a Game developer

I want to build a functional Pac-man style game called "Zac-Man" with assistance from AI

So that I can have a playable version of my game.

## Requirements

Create our index.html , styles.css, javascript.js file
Index.html is the structure of our game
We added the name and the title of the game 
We connect the styles.css
We connect javaScript.js
We make our first heading segment (h1)
We make the background black in styles.css
We make the title and the word “Score”(Score count) yellow
We make the maze walls dark blue
Move to javascript.js
We start making the blue box that is the outside of the maze
We expand the blue box as the outline of the maze
We make mini blue boxes as walls
We make the portals at the middle at the sides of the maze for Zac-man to warp to the other side of the map
We make Zac-man
We make the size, color, speed and shape of Zac-man
We make the Jimmybobs(Ghosts)
We make the shapes, sizes, speeds and different colors to each different jimmybob
We make the controls for our Zac-man ( W - up, S - down, A - left, D - right and arrow keys.
We start the tunneling, collision and movement.
We make Zac man be able to eat the coins
We make it when Zac man eats each coin, the score goes up by one
We make the functions and movements for the Jimmybobs
We make the spawnpoints for the Jimmybobs
We make the spawnpoint for the Zac-man
We filter out the directions that hit walls.
Make the ghost 75% of the time try to move towards Zac-man
Make the ghost 25% of the time move randomly  (Makes them unpredictable)
We start the drawing loop
First we clear the screen
We draw the maze and dots
We set the color of the coins green
We make the maze dark blue
We make the movement 
We start drawing the Jimmybobs
We make the game over mechanic that when a Jimmybob collides with a Zac-man, the game ends
We draw the Zac-man
We choose the Zac-man yellow
We make when the games over, you can click a button “OK” to start over. But it takes too long to move your mouse there so we made that when you press spacebar, the game refreshes and restarts the game
We make it so when its game over, Zac-man cant move anymore
Make the "GAME OVER" and "Press Spacebar to restart" appears on the screen when the game is over
Add a big ball that when eaten gives you a random power up or a power down
add a animation called "The Lottery of Power"
Add a text that tell you which power up or power down you got  
Fix the text that tell you which power up or power down you got
Make the location of the ball random 
Make the ball spawn back at random places when been eaten
Add sounds to the game
## Observations
Visual Setup: A black background is displayed with a dark blue maze and a yellow "Score" counter at the top.
Character Spawning: A yellow Zac-man and multiple colored Jimmybobs (ghosts) appear at their designated spawn points.
Movement Control: Zac-man moves up, down, left, and right using the W, A, S, D or Arrow keys .
Collision Logic: Zac-man stops when hitting the dark blue maze walls and cannot pass through them.
Portals: If Zac-man enters a portal at the edge of the map, he immediately warps to the opposite side of the maze.
Scoring: When Zac-man touches a green coin, the coin disappears and the score count increases by one.
Ghost AI: The Jimmybobs move automatically, with a logic that makes them chase Zac-man 75% of the time and move randomly 25% of the time.
Game Over State: If a Jimmybob touches Zac-man, Zac-man becomes unable to move and the game "freezes."
Restart Mechanic: When the Spacebar is pressed after a Game Over, the game refreshes and restarts everything to the beginning.
A big ball should appear in the maze. 
When Zac-man eats the big ball, an animation appears, and Zac-man gets a random power-up or a power-down.
The location of the ball should be random
The text telling you which power up or power down you got should not be cut
The ball spawn back at random places when been eaten
The animation will be slower 
Sounds should be in the game



## Acceptance criteria

Given that maze walls are defined in the code
Zac-man is moved using W,A,S,D or the arrow keys
The game should load in the browser 
A black screen should appear with a dark blue maze, a yellow segment, and colored Jimmybobs (Ghosts)
Make JimmyBobs active and able to chase Zac-man
When JimmyBobs collides with Zac-man, make the game stop and a “Game Over” Message appears.
Make an “Ok” button under the “Game Over” message. When clicked, the game restarts. The game also can be restarted using the spacebar
Make index.html, styles.css and javascript.js files are connected
Make portals that teleport Zac-man
A big ball should appear in the maze. 
When Zac-man eats the big ball, an animation appears, and Zac-man gets a random power-up or a power-down.
The location of the ball should be random
The text telling you which power up or power down you got should not be cut
The ball spawn back at random places when been eaten
The animation will be slower 
Sounds should be in the game


Non Goals:
* Do not complete in one step

## Instructions
1. Always analyze the user's request.
2. **Work step-by-step** go slowly step by step and see if  the code works or not.
3. If you find something wrong, tell the user.

## Workflow
TDD Iterative  development 1 testable feature at a time.
Comment code for student educational purposes.

## Task
Finish the game
