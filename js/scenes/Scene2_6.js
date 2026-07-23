// ===== SCENE 2.6: HEART-SHAPED PIZZA COOKING MINI-GAME =====
class Scene2_6 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'fridge', 'topping', 'baking', 'eating', 'transition'
        this.state = 'fridge';

        // Ingredients
        this.ingredients = [
            { type: 'cheese', x: 0, y: 0, selected: false },
            { type: 'pepperoni', x: 0, y: 0, selected: false },
            { type: 'mushroom', x: 0, y: 0, selected: false },
            { type: 'pepper', x: 0, y: 0, selected: false },
            { type: 'olive', x: 0, y: 0, selected: false },
        ];
        this.layoutIngredients();

        // Pizza toppings placed
        this.placedToppings = [];
        this.selectedIngredients = [];

        // Dragging
        this.dragging = null;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;

        // Baking timer
        this.bakeTimer = 0;
        this.bakeMaxTime = 180; // 3 seconds at 60fps

        // Eating timer
        this.eatTimer = 0;

        // Fridge animation
        this.fridgeOpen = false;
        this.fridgeTimer = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_6');
    }

    layoutIngredients() {
        // Position ingredients in a row when fridge is open
        const startX = 180;
        const y = 180;
        this.ingredients.forEach((ing, i) => {
            ing.x = startX + i * 120;
            ing.y = y;
        });
    }

    update(keys) {
        this.frame++;
        particles.update();

        // Fade in
        if (this.fadeIn) {
            this.transitionAlpha -= 0.025;
            if (this.transitionAlpha <= 0) {
                this.transitionAlpha = 0;
                this.fadeIn = false;
            }
        }

        // Fade out to scene 2.7
        if (this.fadeOut) {
            this.fadeOutAlpha += 0.015;
            if (this.fadeOutAlpha >= 1) {
                this.game.switchScene('scene2_6b');
            }
            return;
        }

        const mouse = this.game.mouse;

        switch (this.state) {
            case 'fridge':
                this.updateFridge(keys, mouse);
                break;
            case 'topping':
                this.updateTopping(keys, mouse);
                break;
            case 'baking':
                this.updateBaking(keys);
                break;
            case 'eating':
                this.updateEating(keys);
                break;
        }
    }

    updateFridge(keys, mouse) {
        this.fridgeTimer++;

        if (this.fridgeTimer === 1) {
            this.game.showDialogue('Serdar 💜', 'Yağmur için kalp şeklinde pizza yapalım! Buzdolabını aç ve malzemeleri seç!');
        }

        if (this.fridgeTimer > 60 && !this.fridgeOpen) {
            if ((keys.interact && !keys.interactPrev) || mouse.clicked) {
                this.fridgeOpen = true;
                this.game.hideDialogue();
                this.game.showDialogue('🍕', 'Malzemeleri tıklayarak seç! (En az 2) Sonra Space ile devam et.');
                audio.playInteract();
            }
        }

        if (this.fridgeOpen) {
            // Check clicks on ingredients
            if (mouse.clicked) {
                this.ingredients.forEach(ing => {
                    const dx = mouse.x - (ing.x + 10);
                    const dy = mouse.y - (ing.y + 10);
                    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
                        ing.selected = !ing.selected;
                        audio.playChop();
                        particles.sparkle(ing.x + 10, ing.y + 10);
                    }
                });
            }

            // Count selected
            this.selectedIngredients = this.ingredients.filter(i => i.selected);

            // Move to topping phase
            if (keys.space && !keys.spacePrev && this.selectedIngredients.length >= 2) {
                this.game.hideDialogue();
                this.state = 'topping';
                this.game.showDialogue('🍕', 'Malzemeleri pizzanın üstüne sürükle! Bittiğinde Space bas.');
                // Position selected ingredients in sidebar
                this.selectedIngredients.forEach((ing, i) => {
                    ing.x = 50;
                    ing.y = 120 + i * 80;
                });
            }
        }
    }

    updateTopping(keys, mouse) {
        // Drag and drop ingredients onto pizza
        if (mouse.clicked && !this.dragging) {
            // Check if clicking on a sidebar ingredient
            this.selectedIngredients.forEach(ing => {
                const dx = mouse.x - (ing.x + 10);
                const dy = mouse.y - (ing.y + 10);
                if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
                    this.dragging = { type: ing.type, x: mouse.x, y: mouse.y };
                }
            });
        }

        if (this.dragging && mouse.down) {
            this.dragging.x = mouse.x;
            this.dragging.y = mouse.y;
        }

        if (this.dragging && !mouse.down) {
            // Check if dropped on pizza area (center of screen)
            const pizzaCX = this.game.width / 2;
            const pizzaCY = this.game.height / 2 + 20;
            const dx = this.dragging.x - pizzaCX;
            const dy = this.dragging.y - pizzaCY;
            if (Math.sqrt(dx * dx + dy * dy) < 100) {
                this.placedToppings.push({
                    type: this.dragging.type,
                    x: this.dragging.x - 5,
                    y: this.dragging.y - 5,
                });
                audio.playChop();
                particles.sparkle(this.dragging.x, this.dragging.y);
            }
            this.dragging = null;
        }

        // Finish topping
        if (keys.space && !keys.spacePrev && this.placedToppings.length >= 2) {
            this.game.hideDialogue();
            this.state = 'baking';
            this.bakeTimer = 0;
            this.game.showDialogue('🔥', 'Pizza fırına girdi! Pişmesini bekleyin...');
            audio.playSizzle();
        }
    }

    updateBaking(keys) {
        this.bakeTimer++;

        // Sizzle periodically
        if (this.bakeTimer % 60 === 0) {
            audio.playSizzle();
        }

        // Steam particles
        if (this.bakeTimer % 10 === 0) {
            particles.emit(
                this.game.width / 2 + (Math.random() - 0.5) * 60,
                this.game.height / 2 - 20,
                1, {
                spread: 1,
                baseVy: -1,
                life: 30,
                size: 3,
                color: 'rgba(200, 200, 200, 0.5)',
                gravity: -0.02,
            });
        }

        if (this.bakeTimer >= this.bakeMaxTime) {
            this.game.hideDialogue();
            this.state = 'eating';
            this.eatTimer = 0;
            audio.playCollect();
            particles.sparkle(this.game.width / 2, this.game.height / 2);
        }
    }

    updateEating(keys) {
        this.eatTimer++;

        if (this.eatTimer === 1) {
            this.game.showDialogue('Yağmur 💜', 'Bu kalp pizza muhteşem olmuş! Seni seviyorum! ❤️🍕');
            particles.floatingHearts(this.game.width / 2, this.game.height / 2 - 50);
        }

        if (this.eatTimer % 50 === 0 && this.eatTimer < 200) {
            particles.floatingHearts(
                this.game.width / 2 + (Math.random() - 0.5) * 100,
                this.game.height / 2 - 30
            );
        }

        if (keys.space && !keys.spacePrev && this.eatTimer > 100) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // Kitchen background
        Sprites.drawKitchen(ctx, 0, 0, W, H);

        switch (this.state) {
            case 'fridge':
                this.drawFridge(ctx, W, H);
                break;
            case 'topping':
                this.drawTopping(ctx, W, H);
                break;
            case 'baking':
                this.drawBaking(ctx, W, H);
                break;
            case 'eating':
                this.drawEating(ctx, W, H);
                break;
        }

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('MUTFAK', 15, 25);

        // Transitions
        if (this.transitionAlpha > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
        if (this.fadeOutAlpha > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.fadeOutAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }

    drawFridge(ctx, W, H) {
        // Fridge
        Sprites.drawFridge(ctx, W / 2 - 50, H * 0.15, 2, this.fridgeOpen);

        if (this.fridgeOpen) {
            // Ingredient icons
            this.ingredients.forEach(ing => {
                Sprites.drawIngredient(ctx, ing.x, ing.y, ing.type, 2, ing.selected);
                // Label
                ctx.fillStyle = '#5a4a2a';
                ctx.font = '8px "Press Start 2P"';
                ctx.textAlign = 'center';
                const names = { cheese: 'Peynir', pepperoni: 'Sucuk', mushroom: 'Mantar', pepper: 'Biber', olive: 'Zeytin' };
                ctx.fillText(names[ing.type], ing.x + 15, ing.y + 40);
                ctx.textAlign = 'left';
            });

            // Selected count
            const count = this.selectedIngredients.length;
            ctx.fillStyle = count >= 2 ? '#40a060' : '#a04040';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(`Seçilen: ${count}/5`, W / 2, H - 50);
            if (count >= 2) {
                ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
                ctx.fillText('Space: Devam', W / 2, H - 30);
            }
            ctx.textAlign = 'left';
        } else {
            // Hint
            ctx.fillStyle = 'rgba(255, 200, 100, 0.9)';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('E: Buzdolabını Aç', W / 2, H * 0.75);
            ctx.textAlign = 'left';
        }
    }

    drawTopping(ctx, W, H) {
        // Pizza in center
        const pizzaCX = W / 2;
        const pizzaCY = H / 2 + 20;
        Sprites.drawHeartPizza(ctx, pizzaCX, pizzaCY, 2.5, this.placedToppings);

        // Sidebar ingredients
        ctx.fillStyle = 'rgba(30, 15, 50, 0.85)';
        ctx.fillRect(10, 80, 100, this.selectedIngredients.length * 80 + 20);
        ctx.strokeStyle = '#c44dff';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 80, 100, this.selectedIngredients.length * 80 + 20);

        this.selectedIngredients.forEach((ing, i) => {
            Sprites.drawIngredient(ctx, ing.x, ing.y, ing.type, 2);
        });

        // Dragging item
        if (this.dragging) {
            ctx.globalAlpha = 0.7;
            Sprites.drawIngredient(ctx, this.dragging.x - 15, this.dragging.y - 15, this.dragging.type, 3);
            ctx.globalAlpha = 1;
        }

        // Topping count
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '10px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText(`Malzeme: ${this.placedToppings.length}`, W / 2, H - 30);
        if (this.placedToppings.length >= 2) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
            ctx.fillText('Space: Fırınla!', W / 2, H - 10);
        }
        ctx.textAlign = 'left';
    }

    drawBaking(ctx, W, H) {
        // Oven in center
        Sprites.drawOven(ctx, W / 2 - 60, H / 2 - 40, this.frame, 2.5, true);

        // Progress bar
        const progress = this.bakeTimer / this.bakeMaxTime;
        const barW = 200;
        const barH = 16;
        const barX = W / 2 - barW / 2;
        const barY = H - 80;
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barW, barH);
        ctx.fillStyle = `rgb(${255 * progress}, ${100 + 100 * (1 - progress)}, 50)`;
        ctx.fillRect(barX, barY, barW * progress, barH);
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barW, barH);

        ctx.fillStyle = '#ffc0cb';
        ctx.font = '10px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('Pişiyor... 🔥', W / 2, barY - 10);
        ctx.textAlign = 'left';
    }

    drawEating(ctx, W, H) {
        // Show completed pizza
        const pizzaCX = W / 2;
        const pizzaCY = H / 2;
        Sprites.drawHeartPizza(ctx, pizzaCX, pizzaCY, 2.5, this.placedToppings);

        // Golden glow around pizza
        const glow = ctx.createRadialGradient(pizzaCX, pizzaCY + 40, 10, pizzaCX, pizzaCY + 40, 150);
        glow.addColorStop(0, 'rgba(255, 215, 0, 0.15)');
        glow.addColorStop(1, 'rgba(255, 215, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Couple at the table
        Sprites.drawSerdar(ctx, W / 2 - 80, H * 0.6, 0, 1, 2.5);
        Sprites.drawYagmur(ctx, W / 2 + 40, H * 0.6, this.frame, 2.5, 0.5);
    }
}
