function alustaSovellus() {
    const onJQuery = typeof window.jQuery !== "undefined" && typeof window.$ === "function";

    // Apufunktio varoitukselle: käyttää SweetAlert2:ta jos ladattu, muuten selaimen varoitusta
    function naytaVaroitus(viesti) {
        if (typeof Swal !== "undefined" && typeof Swal.fire === "function") {
            Swal.fire({
                icon: "warning",
                title: "Tyhjä kenttä",
                text: viesti,
                confirmButtonColor: "#799deb"
            });
        } else {
            console.warn(viesti);
        }
    }

    // Apufunktio konfetille: käyttää canvas-confetti:a jos ladattu
    function laukaiseKonfetti() {
        if (typeof confetti === "function") {
            confetti({
                particleCount: 55,
                spread: 65,
                origin: { y: 0.7 }
            });
        }
    }

    // Pieni visuaalinen palaute, joka toimii aina myös ilman ulkoisia kirjastoja
    function naytaPikapalaute($kohde, viesti) {
        try {
            if (onJQuery) {
                const $badge = $("<span>")
                    .addClass("pikapalaute-badge")
                    .text(viesti)
                    .css({
                        marginLeft: "10px",
                        padding: "2px 8px",
                        borderRadius: "999px",
                        backgroundColor: "#eef2ff",
                        color: "#3b5bdb",
                        fontSize: "0.78rem",
                        fontWeight: "600",
                        display: "inline-block"
                    });

                $kohde.find(".pikapalaute-badge").remove();
                $kohde.find(".todo-text").after($badge);
                $badge.delay(1400).fadeOut(350, function () {
                    $(this).remove();
                });
            } else {
                const itemEl = $kohde;
                const textEl = itemEl.querySelector(".todo-text");
                if (!textEl) return;

                const vanha = itemEl.querySelector(".pikapalaute-badge");
                if (vanha) vanha.remove();

                const badge = document.createElement("span");
                badge.className = "pikapalaute-badge";
                badge.textContent = viesti;
                badge.style.marginLeft = "10px";
                badge.style.padding = "2px 8px";
                badge.style.borderRadius = "999px";
                badge.style.backgroundColor = "#eef2ff";
                badge.style.color = "#3b5bdb";
                badge.style.fontSize = "0.78rem";
                badge.style.fontWeight = "600";
                badge.style.display = "inline-block";

                textEl.insertAdjacentElement("afterend", badge);
                setTimeout(() => {
                    badge.remove();
                }, 1500);
            }
        } catch (err) {
            console.error("Virhe pikapalautteessa:", err);
        }
    }

    if (onJQuery) {
        const $todoForm = $("#todoForm");
        const $todoInput = $("#todoInput");
        const $todoList = $("#todoList");

        // Lisää uuden tehtävän jQueryn avulla ja animoi sen sisään
        if ($todoForm.length && $todoInput.length && $todoList.length) {
            $todoForm.on("submit", function (event) {
                try {
                    event.preventDefault();

                    const taskText = String($todoInput.val() || "").trim();

                    if (taskText !== "") {
                        const $li = $("<li>")
                            .addClass("todo-item")
                            .css("display", "none");

                        const $checkbox = $("<input>", {
                            type: "checkbox",
                            class: "todo-checkbox"
                        });

                        const $span = $("<span>")
                            .addClass("todo-text")
                            .text(taskText);

                        const $deleteBtn = $("<button>", {
                            type: "button",
                            class: "delete-btn",
                            text: "Poista"
                        });

                        $li.append($checkbox, $span, $deleteBtn);
                        $todoList.append($li);

                        // Pehmeä sisääntulo jQueryllä
                        $li.fadeIn(200);
                        naytaPikapalaute($li, "Lisätty");
                        $todoInput.val("").trigger("focus");
                    } else {
                        naytaVaroitus("Kirjoita tehtävä ennen lisäämistä!");
                    }
                } catch (error) {
                    console.error("Virhe tehtävää lisättäessä:", error);
                }
            });
        }

        // Merkitsee tehtävän tehdyksi ja laukaisee konfettiefektin
        $todoList.on("change", ".todo-checkbox", function () {
            try {
                const $li = $(this).closest(".todo-item");
                const isChecked = $(this).is(":checked");

                $li.toggleClass("completed", isChecked);

                if (isChecked) {
                    laukaiseKonfetti();
                    naytaPikapalaute($li, "Valmis!");
                }
            } catch (error) {
                console.error("Virhe tehtävän tilaa päivitettäessä:", error);
            }
        });

        // Poistaa tehtävän pehmeällä jQuery-animaatiolla
        $todoList.on("click", ".delete-btn", function () {
            try {
                const $li = $(this).closest(".todo-item");
                $li.fadeOut(180, function () {
                    $(this).remove();
                });
            } catch (error) {
                console.error("Virhe tehtävää poistettaessa:", error);
            }
        });
    } else {
        // Vararatkaisu tavallisella JavaScriptillä, jos jQuery ei ole latautunut
        const todoForm = document.querySelector("#todoForm");
        const todoInput = document.querySelector("#todoInput");
        const todoList = document.querySelector("#todoList");

        if (todoForm && todoInput && todoList) {
            todoForm.addEventListener("submit", function (event) {
                try {
                    event.preventDefault();
                    const taskText = String(todoInput.value || "").trim();

                    if (taskText !== "") {
                        const li = document.createElement("li");
                        li.className = "todo-item";

                        const checkbox = document.createElement("input");
                        checkbox.type = "checkbox";
                        checkbox.className = "todo-checkbox";

                        const span = document.createElement("span");
                        span.className = "todo-text";
                        span.textContent = taskText;

                        const deleteBtn = document.createElement("button");
                        deleteBtn.type = "button";
                        deleteBtn.className = "delete-btn";
                        deleteBtn.textContent = "Poista";

                        li.appendChild(checkbox);
                        li.appendChild(span);
                        li.appendChild(deleteBtn);
                        todoList.appendChild(li);

                        naytaPikapalaute(li, "Lisätty");
                        todoInput.value = "";
                        todoInput.focus();
                    } else {
                        naytaVaroitus("Kirjoita tehtävä ennen lisäämistä!");
                    }
                } catch (error) {
                    console.error("Virhe tehtävää lisättäessä:", error);
                }
            });

            todoList.addEventListener("change", function (event) {
                try {
                    const checkbox = event.target.closest(".todo-checkbox");
                    if (!checkbox) return;

                    const li = checkbox.closest(".todo-item");
                    if (!li) return;

                    li.classList.toggle("completed", checkbox.checked);
                    if (checkbox.checked) {
                        laukaiseKonfetti();
                        naytaPikapalaute(li, "Valmis!");
                    }
                } catch (error) {
                    console.error("Virhe tehtävän tilaa päivitettäessä:", error);
                }
            });

            todoList.addEventListener("click", function (event) {
                try {
                    const deleteBtn = event.target.closest(".delete-btn");
                    if (!deleteBtn) return;

                    const li = deleteBtn.closest(".todo-item");
                    if (li) li.remove();
                } catch (error) {
                    console.error("Virhe tehtävää poistettaessa:", error);
                }
            });
        }
    }
}

if (typeof window.jQuery !== "undefined" && typeof window.$ === "function") {
    $(document).ready(alustaSovellus);
} else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", alustaSovellus);
} else {
    alustaSovellus();
}