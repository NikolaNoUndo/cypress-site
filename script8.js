(function() {
	// Index 8's behaviour (Index 7's, with the text-and-number drawings). On narrow screens the sidebar is a bar, and Menu opens the links.
	const toggle = document.querySelector(".side-toggle");
	const nav = document.querySelector(".side-nav");
	if (toggle && nav) toggle.addEventListener("click", () => {
		const open = nav.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});

	// The sidebar's track: a straight hairline beside this page's sections, from the top of the
	// first to the foot of the last. The section whose top has passed a line a third of the way
	// down the window is the current one: its name turns ink, and the bar on the track sits beside
	// it, as tall as the name, gliding there when the section changes (style8.css).
	const map = document.querySelector(".side-map");
	if (map) {
		const svg = map.querySelector(".side-line");
		const path = svg.querySelector(".side-line-path");
		const mark = svg.querySelector(".side-mark");
		const links = [...map.querySelectorAll(".side-sections a")];
		const targets = links.map((link) => document.querySelector(link.hash));
		const X = 26; // the track, in the svg (2px right of the pages' edge, 17px left of the sections)
		let rows = [];
		// Where the links sit, relative to the list; redrawn when the layout changes.
		const measure = () => {
			const top = map.getBoundingClientRect().top;
			rows = links.map((link) => {
				const r = link.parentElement.getBoundingClientRect();
				return { top: r.top - top, bottom: r.bottom - top };
			});
			path.setAttribute("d", `M${X} ${rows[0].top}V${rows[rows.length - 1].bottom}`);
			mark.setAttribute("x", String(X - 1.5));
			mark.setAttribute("y", "0");
		};
		let pending = false;
		const update = () => {
			pending = false;
			if (!rows.length || !rows[0].bottom) measure();
			const line = window.innerHeight / 3;
			const tops = targets.map((target) => (target ? target.getBoundingClientRect().top : Infinity));
			let current = 0;
			tops.forEach((top, i) => {
				if (top <= line) current = i;
			});
			// At the foot of the page the last section is current, even if it never reaches the line.
			if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = targets.length - 1;
			const row = rows[current];
			const inset = 5; // the bar spans the name's text, not its whole line
			mark.setAttribute("height", String(Math.max(0, row.bottom - row.top - 2 * inset)));
			mark.style.transform = `translateY(${(row.top + inset).toFixed(1)}px)`;
			links.forEach((other, i) => {
				if (i === current) other.setAttribute("aria-current", "location");
				else other.removeAttribute("aria-current");
			});
		};
		const schedule = () => {
			if (!pending) {
				pending = true;
				requestAnimationFrame(update);
			}
		};
		window.addEventListener("scroll", schedule, { passive: true });
		new ResizeObserver(() => {
			measure();
			schedule();
		}).observe(map);
		measure();
		update();
	}

	// The fixed-size drawings ([data-fit]) scale down to the width they have; without this they
	// stay at full size, cropped.
	const fits = document.querySelectorAll("[data-fit]");
	if (fits.length && "ResizeObserver" in window) {
		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				const width = Number(entry.target.dataset.fit);
				entry.target.style.setProperty("--fit", String(Math.min(1, entry.contentRect.width / width)));
			}
		});
		fits.forEach((fit) => observer.observe(fit));
	}

	// The drawings play in the first time each comes into view (style8.css): the documents settle,
	// the ties draw, the mismatch is marked, its proof boxed, then the stamp. The solution's drawing
	// follows the steps beside it, one scene each: it plays through them while it is on screen, until
	// a step is picked. Without the script, or with reduced motion, each stands finished, the
	// solution on Recover, and the steps still pick their scene.
	const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window;
	if (motion) {
		document.querySelectorAll(".dx").forEach((dx) => dx.classList.add("dx-armed"));
		const seen = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				seen.unobserve(entry.target);
				entry.target.classList.add("is-on");
			}
		}, { threshold: 0.35 });
		document.querySelectorAll(".dx.dx-play").forEach((play) => seen.observe(play));
	}
	const steps = document.querySelector(".dx-steps");
	const picks = [...document.querySelectorAll(".sa-step")];
	if (steps && picks.length) {
		const scenes = [...steps.querySelectorAll(".dx-scene")];
		let current = Math.max(0, scenes.findIndex((scene) => scene.classList.contains("is-on")));
		let timer = 0;
		let picked = false;
		let visible = false;
		const show = (i) => {
			current = i;
			scenes.forEach((scene, k) => scene.classList.toggle("is-on", k === i));
			picks.forEach((pick, k) => {
				pick.setAttribute("aria-pressed", String(k === i));
				pick.parentElement.classList.toggle("is-live", k === i);
			});
		};
		const next = () => {
			clearTimeout(timer);
			if (picked || !visible || !motion) return;
			timer = setTimeout(() => {
				show((current + 1) % scenes.length);
				next();
			}, 5200);
		};
		picks.forEach((pick, i) => pick.addEventListener("click", () => {
			picked = true;
			clearTimeout(timer);
			show(i);
		}));
		if (motion) {
			// Armed, it waits off screen with no scene, then starts from Connect.
			scenes.forEach((scene) => scene.classList.remove("is-on"));
			let started = false;
			new IntersectionObserver((entries) => {
				for (const entry of entries) {
					visible = entry.isIntersecting;
					if (visible && !started && !picked) {
						started = true;
						show(0);
					}
					next();
				}
			}, { threshold: 0.35 }).observe(steps);
		}
	}
})();

// The hero (Index 8): one order's paper trail as text. While it is on screen it plays in a loop:
// the cases that agree are marked and tied, then the amounts, then the remittance's shortage
// turns vermilion, ties to its signed proof, to the dispute, and is paid back; it holds, then
// clears and starts again. Without the script, or with reduced motion, it stands finished.
(() => {
	const hero = document.querySelector(".tx-hero");
	if (!hero) return;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
	const parts = [...hero.querySelectorAll("[data-s]")];
	const last = Math.max(...parts.map((p) => Number(p.dataset.s)));
	const HOLD = 6; // steps the finished trail holds for
	let step = 0, timer = 0, visible = false;
	const set = (n) => parts.forEach((p) => p.classList.toggle("on", Number(p.dataset.s) <= n));
	const tick = () => {
		timer = 0;
		if (!visible || document.hidden) return;
		step = step >= last + HOLD ? 0 : step + 1;
		set(step);
		timer = setTimeout(tick, step === 0 ? 1000 : 750);
	};
	const go = () => {
		if (!timer && visible && !document.hidden) timer = setTimeout(tick, 600);
	};
	hero.classList.add("tx-armed");
	set(0);
	// The field of digits keeps changing, a digit at a time, as if being read.
	const rows = [...hero.querySelectorAll(".tx-field span")];
	setInterval(() => {
		if (!visible || document.hidden || !rows.length) return;
		for (let k = 0; k < 3; k++) {
			const row = rows[Math.floor(Math.random() * rows.length)];
			const t = row.textContent;
			const i = Math.floor(Math.random() * t.length);
			row.textContent = t.slice(0, i) + Math.floor(Math.random() * 10) + t.slice(i + 1);
		}
	}, 120);
	new IntersectionObserver((entries) => {
		for (const entry of entries) {
			visible = entry.isIntersecting;
			go();
		}
	}, { threshold: 0.2 }).observe(hero);
	document.addEventListener("visibilitychange", go);
})();
