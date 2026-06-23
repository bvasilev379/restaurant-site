const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuButton && navigation) {
    const closeNavigation = () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Отвори менюто");
    };

    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Затвори менюто" : "Отвори менюто"
        );
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNavigation);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            closeNavigation();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navigation.classList.contains("open")) {
            closeNavigation();
            menuButton.focus();
        }
    });

    document.addEventListener("click", (event) => {
        const clickedOutside =
            !navigation.contains(event.target) &&
            !menuButton.contains(event.target);

        if (clickedOutside && navigation.classList.contains("open")) {
            closeNavigation();
        }
    });
}

const revealItems = document.querySelectorAll(".reveal");

if (prefersReducedMotion) {
    revealItems.forEach((item) => item.classList.add("visible"));
} else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.14 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("visible"));
}

const filterButtons = document.querySelectorAll(".filter-button");
const dishCards = document.querySelectorAll(".dish-card");

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const selectedCategory = button.dataset.filter;

        filterButtons.forEach((item) => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        dishCards.forEach((card) => {
            const shouldShow =
                selectedCategory === "all" ||
                card.dataset.category === selectedCategory;

            card.classList.toggle("hidden", !shouldShow);

            if (
                shouldShow &&
                !prefersReducedMotion &&
                typeof card.animate === "function"
            ) {
                card.animate(
                    [
                        { opacity: 0, transform: "translateY(12px)" },
                        { opacity: 1, transform: "translateY(0)" }
                    ],
                    { duration: 380, easing: "ease-out" }
                );
            }
        });
    });
});

const counters = document.querySelectorAll(".count-up");

if (prefersReducedMotion) {
    counters.forEach((counter) => {
        counter.textContent = counter.dataset.target;
    });
} else if (counters.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                const counter = entry.target;
                const target = Number(counter.dataset.target);
                const duration = 1200;
                const startTime = performance.now();

                const updateCounter = (currentTime) => {
                    const progress = Math.min((currentTime - startTime) / duration, 1);
                    const easedProgress = 1 - Math.pow(1 - progress, 3);

                    counter.textContent = Math.round(target * easedProgress);

                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    }
                };

                requestAnimationFrame(updateCounter);
                observer.unobserve(counter);
            });
        },
        { threshold: 0.6 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
} else {
    counters.forEach((counter) => {
        counter.textContent = counter.dataset.target;
    });
}

const reservationForm = document.querySelector("#reservation-form");
const inquiryTypeInputs = document.querySelectorAll("[name='inquiryType']");
const eventOnlyFields = document.querySelectorAll(".event-only");
const formStatus = document.querySelector("#form-status");

const updateInquiryFields = () => {
    const selectedType = document.querySelector("[name='inquiryType']:checked");
    const isEvent = selectedType && selectedType.value === "event";

    eventOnlyFields.forEach((field) => {
        field.hidden = !isEvent;

        const select = field.querySelector("select");
        if (select) {
            select.required = isEvent;
        }
    });
};

inquiryTypeInputs.forEach((input) => {
    input.addEventListener("change", updateInquiryFields);
});

updateInquiryFields();

if (reservationForm && formStatus) {
    const dateInput = reservationForm.querySelector("[name='reservationDate']");

    if (dateInput) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        dateInput.min = `${year}-${month}-${day}`;
    }

    reservationForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const guestName = reservationForm.elements.guestName.value.trim();
        formStatus.textContent =
            `Благодарим, ${guestName}! Това е демо форма и запитването не е изпратено. Обадете се по телефона за потвърждение.`;

        reservationForm.reset();
        updateInquiryFields();
    });
}
