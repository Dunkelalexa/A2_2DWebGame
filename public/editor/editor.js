document.addEventListener("DOMContentLoaded", () => {
    let elementCounter = 0;

    const editor = document.getElementById('editor');
    const levelIdInput = document.getElementById('level-id');

    function px(value) {
        /*if it is a number we converted to number px if not we passed it as it is*/
        return typeof value === 'number' ? `${value}px` : value;
    }

    function makeDraggable(el, container, onStop) {
        el.style.touchAction = 'none';

        el.addEventListener("pointerdown", (event) => {
            if (event.button != 0) return;

            event.preventDefault();

            const startX = event.clientX;
            const startY = event.clientY;
            const startLeft = el.offsetLeft;
            const startTop = el.offsetTop;

            const maxLeft = container.clientWidth - el.offsetWidth;
            const maxTop = container.clientHeight - el.offsetHeight;

            /*focus on the thing i just clicked*/
            el.setPointerCapture(event.pointerId);

            function OnMove(event) {
                /*Calculates how much I have moved*/
                const left = Math.min(Math.max(0, startLeft + event.clientX - startX), maxLeft);
                const top = Math.min(Math.max(0, startTop + event.clientY - startY), maxTop);
                el.style.left = `${left}px`;
                el.style.top = `${top}px`;
            }

            function onUp(event) {
                el.releasePointerCapture(event.pointerId);
                el.removeEventListener("pointermove", OnMove); //OnMove ehen we drag
                el.removeEventListener("pointerup", onUp);     //OnUp when we click
                el.removeEventListener("pointercancel", onUp);
            }

            el.addEventListener("pointermove", OnMove);
            el.addEventListener("pointerup", onUp);
            el.addEventListener("pointercancel", onUp);

        });
    }
    function createElement(type, id, x, y) {
        const element = document.createElement("div");
        element.className = "element";
        element.id = id;
        element.dataset.type = type
        element.style.top = px(y);
        element.style.left = px(x);
        editor.appendChild(element);
        makeDraggable(element, editor, (event) => { });
        /*Prvents from clicking do more things like clicking two boxes */
        element.addEventListener("click", (event) => {
            event.stopPropagation();
        });
        /*right click wont open the default menu that always open, instead is showing the message delete this block*/
        element.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm(`Delete this ${type}?`)) {
                element.remove();
            }
        });
        return element;
    }

    const buttons = document.querySelectorAll(".add-element");

    for (let i = 0; i < buttons.length; i++) {
        const button = buttons[i];

        button.addEventListener("click", () => {
            const type = button.getAttribute("data-type");

            if (type === "catapult" && hasElementOfType("catapult")) {
                alert("There can only be one catapult per level.");
                return;
            }

            const id = `${type}-${elementCounter++}`;
            createElement(type, id, 10, 10);
        });
    }

    document.getElementById('save-level').addEventListener("click", async () => {
        /*removes the space*/
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a level ID to save");
            return;
        }

        const levelPieces = Array.from(document.querySelectorAll(".element"), (b) => {
            const { width, height } = contentSize(b);
            return {
                id: b.id,
                x: b.offsetLeft,
                y: b.offsetTop,
                width,
                height,
                type: b.getAttribute("data-type")
            };
        });

        if (levelPieces.length === 0) {
            alert("The level is empty. C'mon hooman...");
            return;
        }

        if (!hasElementOfType("catapult")) {
            alert("The level needs a catapult.");
            return;
        }

        if (!hasElementOfType("enemy")) {
            alert("The level needs at least one enemy.");
            return;
        }

        const levelData = {
            id: levelId,
            editorWidth: editor.clientWidth,
            editorHeight: editor.clientHeight,
            nextId: elementCounter,
            elements: levelPieces
        };

        try {
            const res = await fetch('/level/' + encodeURIComponent(levelId), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(levelData)
            })

            const data = await res.json();
            if (!res.ok) {
                alert("Error saving level: " + data.error);
                return;
            }
            alert("Level '" + data.level.id + "' saved successfully");
        } catch (err) {
            alert("error saving level: " + err.message);
        }
        
    });

    document.getElementById('load-level').addEventListener("click", async () => {
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Enter a level ID to load")
            return;
        }

        try {
            const res = await fetch('/level/' + encodeURIComponent(levelId));

            if (!res.ok) {
                const data = await res.json();
                alert("Error loading level: " + data.error);
                return;
            }

            const level = await res.json();
            console.log(level);

            clearEditor();

            for (let i = 0; i < level.elements.length; i++) {
                const piece = level.elements[i];
                const element = createElement(piece.type, piece.id, piece.x, piece.y);
                element.style.width = px(piece.width);
                element.style.height = px(piece.height);
            }

            elementCounter = level.nextId;
        } catch (err) {
            alert("error loading level: " + err.message);
        }
    });

    document.getElementById('clear-level').addEventListener("click", () => {
        if (confirm("Clear the whole level?")) {
            clearEditor();
            elementCounter = 0;
        }
    });

    function contentSize(el) {
        /*get the current style of the element in the DOM*/
        const cs = getComputedStyle(el);
        return {
            width: el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),  /*get the element without the padding*/
            height: el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
        }
    }

    function hasElementOfType(type) {
        const elements = document.querySelectorAll(".element");

        for (let i = 0; i < elements.length; i++) {
            if (elements[i].getAttribute("data-type") === type) {
                return true;
            }
        }
        return false;
    }

    function clearEditor() {
        const elements = document.querySelectorAll(".element");

        for (let i = 0; i < elements.length; i++) {
            elements[i].remove();
        }
    }
});