(function() {
	// Index 9's behaviour (Index 8's, with the figure-style drawings). On narrow screens the sidebar is a bar, and Menu opens the links.
	const toggle = document.querySelector(".side-toggle");
	const nav = document.querySelector(".side-nav");
	if (toggle && nav) toggle.addEventListener("click", () => {
		const open = nav.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});

	// The sidebar's track: a straight hairline beside this page's sections, from the top of the
	// first to the foot of the last. The section whose top has passed a line a third of the way
	// down the window is the current one: its name turns ink, and the bar on the track sits beside
	// it, as tall as the name, gliding there when the section changes (style9.css).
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

	// The drawings play in the first time each comes into view (style9.css): the documents settle,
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

// The hero (Index 9): Cypress among the squares of every deduction. While it is on screen it
// plays in a loop: the command types out, the squares are matched, one turns vermilion and the
// retailer's portal replies with the cash; it holds, then the next retailer. On phones the stage
// is narrower (style9.css), so data-fit follows. Without the script, or with reduced motion, it
// stands finished on Walmart's reply.
(() => {
// The retailers' marks, on their square tiles, shared by the hero and the problem.
const petal = "M-1.4 -4.2L-2.6 -14A2.6 2.6 0 0 1 2.6 -14L1.4 -4.2A1.4 1.4 0 0 1 -1.4 -4.2Z";
const LOGOS = {
	walmart: `<rect width="52" height="52" fill="#0071ce"/><g transform="translate(26 26)" fill="#ffc220">${[0, 60, 120, 180, 240, 300].map((r) => `<path d="${petal}" transform="rotate(${r})"/>`).join("")}</g>`,
	target: `<rect width="52" height="52" fill="#fff"/><circle cx="26" cy="26" r="20" fill="#cc0000"/><circle cx="26" cy="26" r="13.5" fill="#fff"/><circle cx="26" cy="26" r="7" fill="#cc0000"/>`,
	amazon: `<rect width="52" height="52" fill="#232f3e"/><path d="M11 29Q26 39 41 29" fill="none" stroke="#ff9900" stroke-width="4" stroke-linecap="round"/><path d="M35.5 26.5L41.5 28.6L39.6 34.6" fill="none" stroke="#ff9900" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
	cvs: `<rect width="52" height="52" fill="#fff"/><path d="M26 40C10 29 9 17 17 14C21 12.5 24.5 14.5 26 18C27.5 14.5 31 12.5 35 14C43 17 42 29 26 40Z" fill="#cc0000"/>`,
};
const logo = (key) => `<svg viewBox="0 0 52 52" aria-hidden="true">${LOGOS[key]}</svg>`;

(() => {
	const hero = document.querySelector(".cx-hero");
	if (!hero) return;
	const narrow = window.matchMedia("(max-width: 640px)");
	const fit = () => (hero.dataset.fit = narrow.matches ? "390" : "1000");
	fit();
	if (narrow.addEventListener) narrow.addEventListener("change", fit);
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

	const cells = [...hero.querySelectorAll(".cx-cell")];
	const hot = hero.querySelector(".cx-cell[data-hot]");
	const others = cells.filter((c) => c !== hot);
	const typed = hero.querySelector(".cx-typed");
	const command = typed.textContent;
	let count = hero.querySelector(".cx-count");
	const total = Number(count.textContent);
	const line2 = hero.querySelector(".cx-cmd-2");
	const tie = hero.querySelector(".cx-hero-tie");
	const reply = hero.querySelector(".cx-hero-b");
	const fields = [".cx-logo", ".cx-sender", ".cx-claim", ".cx-msg", ".cx-amt", ".cx-ref"].map((s) => hero.querySelector(s));
	const status = hero.querySelector(".cx-status");
	const matching = status.innerHTML;
	const amt = fields[4];

	// The replies: retailer, portal, claim, what happened, the cash, the PO.
	const replies = [
		["walmart", "Walmart Retail Link", "88214", "Deduction reversed. Credit issued.", "+$4,186.20", "PO 4471"],
		["target", "Target Partners Online", "30517", "Shortage claim approved. Repaid.", "+$2,392.00", "PO 5528"],
		["amazon", "Amazon Vendor Central", "77105", "Chargeback reversed. Credit applied.", "+$1,872.40", "PO 6620"],
		["cvs", "CVS Supplier Portal", "40391", "Pricing deduction reversed.", "+$3,310.00", "PO 2187"],
	];
	let current = 0;
	const fill = (r) => r.forEach((v, i) => (i ? (fields[i].textContent = v) : (fields[0].innerHTML = logo(v))));

	let timers = [];
	let visible = false;
	let running = false;
	const later = (ms, fn) => timers.push(setTimeout(fn, ms));
	const stop = () => {
		timers.forEach(clearTimeout);
		timers = [];
		running = false;
	};
	// The cash counts up from $0.00 to what the retailer paid back; the chip keeps its final width.
	const countUp = (text) => {
		const value = Number(text.replace(/[^0-9.]/g, ""));
		amt.style.minWidth = "";
		amt.textContent = text;
		amt.style.minWidth = amt.offsetWidth + "px";
		const STEPS = 24;
		for (let k = 0; k <= STEPS; k++)
			later(k * 40, () => {
				const v = (value * (1 - Math.pow(1 - k / STEPS, 3))).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
				amt.textContent = "+$" + v;
			});
	};
	const reset = () => {
		cells.forEach((c) => c.classList.remove("cx-ink", "cx-hot", "cx-scan", "cx-ping"));
		hero.classList.remove("cx-working");
		status.innerHTML = matching;
		typed.textContent = "";
		count = hero.querySelector(".cx-count");
		count.textContent = "0";
		[line2, tie, reply].forEach((el) => el.classList.remove("on"));
	};
	const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
	const cycle = () => {
		stop();
		running = true;
		reset();
		fill(replies[current]);
		let t = 500;
		for (let i = 1; i <= command.length; i++) later(t + i * 45, () => (typed.textContent = command.slice(0, i)));
		t += command.length * 45 + 350;
		later(t, () => {
			line2.classList.add("on");
			hero.classList.add("cx-working");
		});
		// Matching: a square at a time is read; a few are kept, filled in ink.
		const order = shuffle(others);
		const SCAN = 2400, STEPS = 24, KEEP = 5;
		for (let k = 0; k < STEPS; k++)
			later(t + (k * SCAN) / STEPS, () => {
				const c = order[k];
				c.classList.add(k % 5 === 2 && k / 5 < KEEP ? "cx-ink" : "cx-scan");
				later(220, () => c.classList.remove("cx-scan"));
			});
		for (let k = 1; k <= 30; k++) later(t + (k * SCAN) / 30, () => (count.textContent = String(Math.round((total * k) / 30))));
		t += SCAN + 200;
		later(t, () => {
			hero.classList.remove("cx-working");
			status.textContent = `${total} matched · 1 in error`;
			hot.classList.add("cx-hot", "cx-ping");
		});
		later(t + 500, () => tie.classList.add("on"));
		later(t + 850, () => reply.classList.add("on"));
		later(t + 1150, () => countUp(replies[current][4]));
		later(t + 1600, () => (status.textContent = "1 dispute filed · paid back"));
		// Hold, then clear the reply and start on the next retailer.
		later(t + 6200, () => [tie, reply].forEach((el) => el.classList.remove("on")));
		later(t + 6900, () => {
			current = (current + 1) % replies.length;
			cycle();
		});
	};
	const go = () => {
		if (visible && !document.hidden) {
			if (!running) cycle();
		} else stop();
	};
	hero.classList.add("cx-armed");
	reset();
	// The field around the grid: now and then a square lights up and fades, as if being read.
	const field = [...hero.querySelectorAll(".cx-f")];
	setInterval(() => {
		if (!visible || document.hidden || !field.length) return;
		const f = field[Math.floor(Math.random() * field.length)];
		f.classList.add("cx-f-on");
		setTimeout(() => f.classList.remove("cx-f-on"), 1400);
	}, 300);
	new IntersectionObserver((entries) => {
		for (const entry of entries) visible = entry.isIntersecting;
		go();
	}, { threshold: 0.2 }).observe(hero);
	document.addEventListener("visibilitychange", go);
})();

// The problem (Index 9): last year's deductions, a square each in a row per type. On phones the
// stage is narrower, each type's tag over its squares, so data-fit follows. As it plays in, Held
// back counts up with the squares; then a frame checks the types one at a time (each one's wrong
// squares turn vermilion) as In error adds up, a vermilion badge on its corner with what that type
// held in error. Then it keeps gliding from type to type while on screen, or to the row under the
// pointer. Without the script, or with reduced motion, it stands finished on Promotions.
(() => {
	const fig = document.querySelector(".cx-problem");
	if (!fig) return;
	const narrow = window.matchMedia("(max-width: 640px)");
	const fit = () => (fig.dataset.fit = narrow.matches ? "390" : "556");
	fit();
	if (narrow.addEventListener) narrow.addEventListener("change", fit);
	if (!fig.classList.contains("dx-armed")) return;

	const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
	const count = (el, from, ms) => {
		const v = Number(el.dataset.v);
		for (let k = 0; k <= 20; k++) setTimeout(() => (el.textContent = money(v * (1 - Math.pow(1 - k / 20, 3)))), from + (k * ms) / 20);
	};

	// The frame: to a type's squares, its badge to what that type held in error.
	const blocks = [...fig.querySelectorAll(".cx-pb")];
	const frame = fig.querySelector(".cx-frame");
	const badge = frame.querySelector(".cx-badge");
	let current = 0;
	const pick = (b) => {
		current = b;
		const block = blocks[b];
		const [xd, yd, wd, hd] = block.dataset.fd.split(",");
		const [xp, yp, wp, hp] = block.dataset.fp.split(",");
		Object.entries({ fxd: xd, fyd: yd, fwd: wd, fhd: hd, fxp: xp, fyp: yp, fwp: wp, fhp: hp }).forEach(([k, v]) => frame.style.setProperty("--" + k, v));
		// The badge fades out as the frame leaves and back in with the new sum as it lands.
		const sum = money(Number(block.dataset.v));
		if (!frame.classList.contains("on")) badge.textContent = sum;
		else if (badge.textContent !== sum) {
			badge.classList.add("swap");
			clearTimeout(swapTimer);
			swapTimer = setTimeout(() => {
				badge.textContent = sum;
				badge.classList.remove("swap");
			}, 450);
		}
		blocks.forEach((el, i) => el.classList.toggle("on", i === b));
		frame.classList.add("on");
	};
	let swapTimer = 0;
	blocks.forEach((el) => el.classList.remove("on"));

	// Then from type to type, while on screen and not under the pointer.
	let timer = 0, visible = false, hovering = false, started = false;
	const step = () => {
		clearTimeout(timer);
		if (!started || !visible || hovering || document.hidden) return;
		timer = setTimeout(() => {
			pick((current + 1) % blocks.length);
			step();
		}, 4800);
	};
	blocks.forEach((block, b) =>
		block.addEventListener("pointerenter", () => {
			if (!started) return;
			hovering = true;
			clearTimeout(timer);
			pick(b);
		})
	);
	fig.addEventListener("pointerleave", () => {
		hovering = false;
		step();
	});
	new IntersectionObserver((entries) => {
		for (const entry of entries) visible = entry.isIntersecting;
		step();
	}, { threshold: 0.2 }).observe(fig);
	document.addEventListener("visibilitychange", step);

	// The play-in, once style9.css starts it (.is-on): the frame checks each type as its squares turn.
	const begin = () => {
		// Same pace as the squares' --t in the markup: the frame comes to a type every 1.3s.
		count(fig.querySelector(".cx-held"), 200, 1400);
		count(fig.querySelector(".cx-errsum"), 2200, 6000);
		blocks.forEach((_, b) => setTimeout(() => pick(b), 1800 + b * 1300));
		setTimeout(() => {
			started = true;
			pick(0);
			step();
		}, 1800 + blocks.length * 1300 + 1800);
	};
	fig.querySelectorAll(".cx-held, .cx-errsum").forEach((el) => (el.textContent = "$0"));
	if (fig.classList.contains("is-on")) begin();
	else {
		const watch = new MutationObserver(() => {
			if (!fig.classList.contains("is-on")) return;
			watch.disconnect();
			begin();
		});
		watch.observe(fig, { attributes: true, attributeFilter: ["class"] });
	}
})();

// The twist (Index 9): the same $742,180 in each column, recovered, an ink bar with its card. While
// on screen they play in turn, the left one, then the right one: a cursor fades in, glides to the
// card and right-clicks it, a menu opens, it picks Leave in operating (left) or Move to treasury
// (right), the menu closes and the cursor fades, then the cash flows out as wide bands to where it
// ends up, their cards come in, and the badge counts up the year's interest. Both stay finished for
// a while, then it starts again. One requestAnimationFrame timeline draws it all. Without the
// script, or with reduced motion, each stands finished.
(() => {
	const figs = [...document.querySelectorAll(".cx-tf")];
	if (!figs.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
	const START = [250, 300], CARD = [128, 92], OPT = [[290, 144], [290, 176]];
	const FROM = 26, TO = 296; // the bands' clip, from the cash's bar to the far bars
	const PLAY = 6400, GAP = 700, HOLD = 3600; // one column's turn, the pause between, the rest at the end
	const clamp = (x) => Math.max(0, Math.min(1, x));
	const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
	// From a to b on a gentle bow, like a hand moving a mouse.
	const glide = (a, b, u) => {
		const e = ease(clamp(u)), bow = Math.sin(Math.PI * e) * 0.1;
		const dx = b[0] - a[0], dy = b[1] - a[1];
		return [a[0] + dx * e - dy * bow, a[1] + dy * e + dx * bow];
	};
	const tap = (t, at) => (t >= at && t < at + 180 ? 1 - 0.14 * Math.sin((Math.PI * (t - at)) / 180) : 1);
	const parts = figs.map((fig) => ({
		v: Number(fig.dataset.v),
		pick: Number(fig.dataset.pick),
		clip: fig.querySelector(".cx-tf-clip"),
		dst: [...fig.querySelectorAll(".cx-tf-dst")],
		badge: fig.querySelector(".cx-tf-badge"),
		menu: fig.querySelector(".cx-menu"),
		opts: [...fig.querySelectorAll(".cx-opt")],
		cursor: fig.querySelector(".cx-cursor"),
		fig,
	}));
	const reset = (p) => {
		p.fired = new Set();
		p.clip.setAttribute("width", FROM);
		p.dst.forEach((d) => d.classList.remove("on"));
		p.menu.classList.remove("on");
		p.opts.forEach((o) => o.classList.remove("hover", "chosen"));
		p.badge.textContent = "+$0";
		p.cursor.style.opacity = "0";
		p.cursor.style.transform = `translate(${START[0]}px,${START[1]}px)`;
	};
	const once = (p, t, at, fn) => {
		if (t >= at && !p.fired.has(at)) {
			p.fired.add(at);
			fn();
		}
	};
	// One column at time t of its turn.
	const draw = (p, t) => {
		if (t < 0) return;
		const opt = OPT[p.pick];
		let pos = START;
		if (t >= 300 && t < 1300) pos = glide(START, CARD, (t - 300) / 1000);
		else if (t >= 1300 && t < 1800) pos = CARD;
		else if (t >= 1800) pos = glide(CARD, opt, (t - 1800) / 750);
		const s = tap(t, 1400) * tap(t, 2900);
		const alpha = t < 300 ? t / 300 : t < 3500 ? 1 : 1 - clamp((t - 3500) / 300);
		p.cursor.style.opacity = alpha.toFixed(3);
		p.cursor.style.transform = `translate(${pos[0].toFixed(2)}px,${pos[1].toFixed(2)}px) scale(${s.toFixed(3)})`;
		once(p, t, 1400, () => p.menu.classList.add("on"));
		once(p, t, 2500, () => p.opts[p.pick].classList.add("hover"));
		once(p, t, 2900, () => {
			p.opts[p.pick].classList.remove("hover");
			p.opts[p.pick].classList.add("chosen");
		});
		once(p, t, 3500, () => p.menu.classList.remove("on"));
		// The cash flows out to where it ends up; the cards there come in as it arrives.
		const f = ease(clamp((t - 3700) / 1200));
		p.clip.setAttribute("width", (FROM + (TO - FROM) * f).toFixed(1));
		p.dst.forEach((d, i) => once(p, t, 4750 + i * 120, () => d.classList.add("on")));
		const g = 1 - Math.pow(1 - clamp((t - 4600) / 1600), 2);
		const text = "+$" + Math.round(p.v * g).toLocaleString("en-US");
		if (p.badge.textContent !== text) p.badge.textContent = text;
	};
	const TOTAL = parts.length * PLAY + (parts.length - 1) * GAP + HOLD;
	let raf = 0, t0 = 0;
	const frame = (now) => {
		const t = now - t0;
		if (t >= TOTAL) {
			// Clear both and start again.
			parts.forEach(reset);
			t0 = now;
			raf = requestAnimationFrame(frame);
			return;
		}
		parts.forEach((p, i) => draw(p, t - i * (PLAY + GAP)));
		raf = requestAnimationFrame(frame);
	};
	let visible = false;
	const go = () => {
		if (visible && !document.hidden) {
			if (!raf) {
				parts.forEach(reset);
				t0 = performance.now();
				raf = requestAnimationFrame(frame);
			}
		} else if (raf) {
			cancelAnimationFrame(raf);
			raf = 0;
		}
	};
	parts.forEach((p) => {
		p.fig.classList.add("cx-armed");
		reset(p);
	});
	new IntersectionObserver((entries) => {
		for (const entry of entries) visible = entry.isIntersecting;
		go();
	}, { threshold: 0.3 }).observe(figs[0].closest(".twist-panels") || figs[0]);
	document.addEventListener("visibilitychange", go);
})();

// Approve (Index 9): once the dispute and its buttons are in, a cursor fades in and hovers between
// Approve and Edit, as if making up its mind: it rests on one, drifts to the other, stops halfway,
// goes back. It never clicks. It runs only while the Approve scene shows and is on screen; without
// the script, or with reduced motion, there is no cursor.
(() => {
	const scene = document.querySelector('.cx-sol .dx-scene[data-scene="2"]');
	const cursor = scene && scene.querySelector(".cx-ap-cursor");
	if (!cursor || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
	const btns = [...scene.querySelectorAll(".cx-btn")];
	if (btns.length < 2) return;
	const clamp = (x) => Math.max(0, Math.min(1, x));
	const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
	// Each button's box in the scene's own (unscaled) pixels.
	const boxes = () => {
		const r = scene.getBoundingClientRect(), k = r.width / scene.offsetWidth || 1;
		return btns.map((b) => {
			const q = b.getBoundingClientRect();
			return { x: (q.left - r.left) / k, y: (q.top - r.top) / k, w: q.width / k, h: q.height / k };
		});
	};
	// The path: in from below, onto Approve, over to Edit, back halfway, a pause, onto Approve, and
	// round again. [x, y, ms to get there, ms to stay]; a is Approve, e is Edit, h is in between.
	const path = (a, e) => {
		const A = [a.x + a.w * 0.55, a.y + a.h * 0.55], E = [e.x + e.w * 0.5, e.y + e.h * 0.55];
		const H = [(A[0] + E[0]) / 2 + 4, A[1] + 12], S = [A[0] + 70, A[1] + 80];
		return { start: S, intro: [[...A, 800, 1100]], loop: [[...E, 600, 900], [...H, 500, 450], [...A, 450, 1000], [...E, 550, 600], [...A, 500, 1200]] };
	};
	let raf = 0, t0 = 0, plan = null, legs = [], wasOn = false;
	const build = () => {
		const [a, e] = boxes();
		plan = path(a, e);
		plan.boxes = [a, e];
		legs = [];
		let from = plan.start, at = 0;
		const add = ([x, y, go, stay]) => {
			legs.push({ from, to: [x, y], start: at, go, stay });
			at += go + stay;
			from = [x, y];
		};
		plan.intro.forEach(add);
		plan.introEnd = at;
		plan.loop.forEach(add);
		plan.loopLen = at - plan.introEnd;
	};
	const WAIT = 2200; // the buttons come in at 1.75s
	const place = (t) => {
		if (t < WAIT) {
			cursor.style.opacity = "0";
			return null;
		}
		let u = t - WAIT;
		if (u >= plan.introEnd) u = plan.introEnd + ((u - plan.introEnd) % plan.loopLen);
		let pos = legs[legs.length - 1].to;
		for (const leg of legs) {
			if (u < leg.start || u >= leg.start + leg.go + leg.stay) continue;
			const e = ease(clamp((u - leg.start) / leg.go)), bow = Math.sin(Math.PI * e) * 0.08;
			const dx = leg.to[0] - leg.from[0], dy = leg.to[1] - leg.from[1];
			pos = [leg.from[0] + dx * e - dy * bow, leg.from[1] + dy * e + dx * bow];
			break;
		}
		// A hand never quite stops: a slow drift of a pixel or so.
		const x = pos[0] + Math.sin(t / 700) * 1.2, y = pos[1] + Math.cos(t / 900) * 0.9;
		cursor.style.opacity = clamp((t - WAIT) / 300).toFixed(3);
		cursor.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;
		return [x, y];
	};
	const frame = (now) => {
		const on = scene.classList.contains("is-on");
		if (on && !wasOn) {
			t0 = now;
			plan = null;
		}
		wasOn = on;
		// Measure the buttons once they have settled in.
		if (on && !plan && now - t0 >= WAIT) build();
		if (on && plan) {
			const tip = place(now - t0);
			plan.boxes.forEach((b, i) => {
				const inside = !!tip && tip[0] >= b.x && tip[0] <= b.x + b.w && tip[1] >= b.y && tip[1] <= b.y + b.h;
				btns[i].classList.toggle("hover", inside);
			});
		} else {
			cursor.style.opacity = "0";
			btns.forEach((b) => b.classList.remove("hover"));
		}
		raf = requestAnimationFrame(frame);
	};
	new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (entry.isIntersecting && !document.hidden) {
				if (!raf) raf = requestAnimationFrame(frame);
			} else if (raf) {
				cancelAnimationFrame(raf);
				raf = 0;
				wasOn = false;
			}
		}
	}, { threshold: 0 }).observe(scene.closest(".cx-sol") || scene);
	window.addEventListener("resize", () => plan && build());
})();
})();

// The problem as a grid (Index 9): the first time it comes into view each cell's sum counts up,
// one cell after another. Without the script, or with reduced motion, they stand finished.
(() => {
	const sec = document.querySelector(".cx-pg");
	if (!sec || !("IntersectionObserver" in window)) return;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
	const nums = [...sec.querySelectorAll("[data-v]")];
	nums.forEach((el) => (el.textContent = money(0)));
	const io = new IntersectionObserver((es) => {
		if (!es.some((e) => e.isIntersecting)) return;
		io.disconnect();
		nums.forEach((el) => {
			const v = Number(el.dataset.v);
			const from = parseFloat(el.closest(".cx-pg-cell").style.getPropertyValue("--d")) || 0;
			for (let k = 0; k <= 24; k++) setTimeout(() => (el.textContent = money(v * (1 - Math.pow(1 - k / 24, 3)))), from + (k * 1200) / 24);
		});
	}, { threshold: 0.25 });
	io.observe(sec);
})();

// The problem grid's ink cell (Index 9): a field of hexagons behind the sum, like the hero's field
// of squares: pointy-top hexagons (26px wide, square corners) in hairlines a shade off the ink,
// a few filled a shade lighter; now and then one lights up and fades. Solid colours only, the field
// fading toward the text through the canvas's mask. Only while on screen; with reduced motion it
// stands still with two lit.
(() => {
	const cell = document.querySelector(".cx-pg-sum");
	const canvas = cell && cell.querySelector(".cx-pg-floor");
	if (!canvas || !canvas.getContext) return;
	const ctx = canvas.getContext("2d");
	const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window;
	const R = 15, GAP = 12, CORNER = 0;
	const HW = Math.sqrt(3) * R, DX = HW + GAP, DY = (DX * Math.sqrt(3)) / 2;
	// Paper over the ink at about 7%, 3%, 18% and 7%, worked out as solid colours.
	const INK = [20, 20, 20], LINE = [36, 36, 36], FILL = [27, 27, 27], ON_LINE = [60, 60, 60], ON_FILL = [36, 36, 36];
	const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
	const hash = (a, b) => {
		const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
		return h - Math.floor(h);
	};
	const ease = (t) => t * t * (3 - 2 * t);
	let W = 0, H = 0, S = 1, tiles = [], lights = [];
	const size = () => {
		const r = canvas.getBoundingClientRect();
		W = Math.max(1, Math.round(r.width));
		H = Math.max(1, Math.round(r.height));
		S = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = W * S;
		canvas.height = H * S;
		// Laid from the top right corner, where the field shows most; about a third are left out.
		tiles = [];
		for (let row = 0, y = 10; y - R < H; row++, y += DY)
			for (let c = 0, x = W - 22 + (row & 1 ? DX / 2 : 0); x + HW / 2 > 0; c++, x -= DX)
				if (hash(c + 31, row + 17) >= 0.32) tiles.push({ x, y, fill: hash(c, row) < 0.16, lit: 0 });
	};
	// Where a lit hexagon may show: the open part of the cell, away from the text.
	const open = (t) => t.x > W * 0.42 && t.y < H * 0.62 && t.x < W - 8 && t.y > 12;
	const hex = (x, y) => {
		const p = [];
		for (let k = 0; k < 6; k++) {
			const a = ((60 * k - 90) * Math.PI) / 180;
			p.push([x + R * Math.cos(a), y + R * Math.sin(a)]);
		}
		ctx.beginPath();
		ctx.moveTo((p[5][0] + p[0][0]) / 2, (p[5][1] + p[0][1]) / 2);
		for (let k = 0; k < 6; k++) ctx.arcTo(p[k][0], p[k][1], p[(k + 1) % 6][0], p[(k + 1) % 6][1], CORNER);
		ctx.closePath();
	};
	const draw = () => {
		ctx.setTransform(S, 0, 0, S, 0, 0);
		ctx.clearRect(0, 0, W, H);
		ctx.lineWidth = 1;
		ctx.lineJoin = "round";
		for (const t of tiles) {
			hex(t.x, t.y);
			const base = t.fill ? FILL : INK;
			if (t.fill || t.lit > 0) (ctx.fillStyle = mix(base, ON_FILL, t.lit)), ctx.fill();
			ctx.strokeStyle = mix(LINE, ON_LINE, t.lit);
			ctx.stroke();
		}
	};
	const start = () => {
		size();
		if (!motion) {
			// Standing still: two lit, in the open part.
			const pick = tiles.filter(open).sort((a, b) => hash(a.x, a.y) - hash(b.x, b.y));
			pick.slice(0, 2).forEach((t) => (t.lit = 1));
			draw();
			window.addEventListener("resize", () => (size(), tiles.filter(open).sort((a, b) => hash(a.x, a.y) - hash(b.x, b.y)).slice(0, 2).forEach((t) => (t.lit = 1)), draw()));
			return;
		}
		draw();
		window.addEventListener("resize", () => ((lights = []), size(), draw()));
		let visible = false, raf = 0, last = 0, next = 0;
		const UP = 600, HOLD = 1400, DOWN = 1600;
		const frame = (now) => {
			raf = 0;
			if (!visible || document.hidden) return;
			if (now - last >= 33) {
				last = now;
				if (now >= next && lights.length < 3) {
					const free = tiles.filter((t) => open(t) && !lights.some((l) => l.t === t));
					if (free.length) lights.push({ t: free[Math.floor(Math.random() * free.length)], t0: now });
					next = now + 900 + Math.random() * 900;
				}
				lights = lights.filter((l) => {
					const e = now - l.t0;
					l.t.lit = e < UP ? ease(e / UP) : e < UP + HOLD ? 1 : ease(Math.max(0, 1 - (e - UP - HOLD) / DOWN));
					return e < UP + HOLD + DOWN;
				});
				draw();
			}
			raf = requestAnimationFrame(frame);
		};
		const go = () => {
			if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
		};
		new IntersectionObserver((es) => {
			for (const e of es) visible = e.isIntersecting;
			go();
		}).observe(cell);
		document.addEventListener("visibilitychange", go);
	};
	start();
})();

// The footer's logo (Index 9), a surface to touch: the logotype's letters rise toward the pointer
// like keys on springs, more the nearer they are, and the one under it turns vermilion (outright,
// never a blend); a tap sends a wave along the word from where it lands. As they rise the letters
// show more of themselves above the page's bottom edge. Only while on screen; nothing happens on
// its own; with reduced motion, or without the script, the word stands still.
(() => {
	const box = document.querySelector(".cx-fmark");
	const svg = box && box.querySelector("svg");
	const word = svg && svg.querySelector(".cx-fl-word");
	if (!word || !word.getBBox || !("IntersectionObserver" in window)) return;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const VX = 357, VW = 1117.91; // the viewBox's left and width, in the logo's units
	const LIFT = 36, REACH = 300; // how high a letter rises, and how far the pointer reaches, in logo units
	const INK = "#141414", HOT = "#e2461f";
	// A letter may be more than one path: group the paths whose spans overlap, left to right.
	const parts = [...word.querySelectorAll("path")].map((p) => ({ p, b: p.getBBox() })).sort((a, b) => a.b.x - b.b.x);
	const letters = [];
	for (const q of parts) {
		const l = letters[letters.length - 1];
		if (l && q.b.x < l.x1 - Math.min(q.b.width, l.x1 - l.x0) * 0.5) l.paths.push(q.p), (l.x1 = Math.max(l.x1, q.b.x + q.b.width));
		else letters.push({ paths: [q.p], x0: q.b.x, x1: q.b.x + q.b.width });
	}
	const NS = "http://www.w3.org/2000/svg";
	for (const l of letters) {
		l.g = document.createElementNS(NS, "g");
		word.appendChild(l.g);
		l.paths.forEach((p) => l.g.appendChild(p));
		l.cx = (l.x0 + l.x1) / 2;
		l.y = 0; l.v = 0; l.hot = false;
	}
	let px = 0, over = false, tap = null, kicks = [], raf = 0, visible = false;
	const at = (e) => {
		const r = svg.getBoundingClientRect();
		px = VX + ((e.clientX - r.left) / r.width) * VW;
	};
	const nearest = () => letters.reduce((m, l) => (Math.abs(l.cx - px) < Math.abs(m.cx - px) ? l : m), letters[0]);
	const step = (now) => {
		kicks = kicks.filter((k) => (now >= k.at ? ((k.l.v += k.v), false) : true));
		const near = over ? nearest() : tap && now < tap.until ? tap.l : null;
		let moving = kicks.length > 0 || (tap && now < tap.until);
		for (const l of letters) {
			const d = Math.abs(l.cx - px);
			const f = over && d < REACH ? 1 - d / REACH : 0;
			const target = LIFT * f * f * (3 - 2 * f);
			l.v = (l.v + (target - l.y) * 0.14) * 0.74;
			l.y += l.v;
			if (Math.abs(l.v) < 0.02 && Math.abs(target - l.y) < 0.05) (l.y = target), (l.v = 0);
			else moving = true;
			l.g.setAttribute("transform", `translate(0 ${(-l.y).toFixed(2)})`);
			const hot = l === near;
			if (hot !== l.hot) (l.hot = hot), l.g.setAttribute("fill", hot ? HOT : INK);
		}
		return moving;
	};
	const frame = (now) => {
		raf = 0;
		if (!visible || document.hidden) return;
		if (step(now) || over) raf = requestAnimationFrame(frame);
	};
	const go = () => {
		if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
	};
	svg.addEventListener("pointermove", (e) => {
		if (e.pointerType === "touch") return;
		at(e); over = true; go();
	});
	svg.addEventListener("pointerleave", () => { over = false; go(); });
	svg.addEventListener("pointerdown", (e) => {
		at(e);
		const now = performance.now();
		tap = { l: nearest(), until: now + 700 };
		for (const l of letters) kicks.push({ l, at: now + Math.abs(l.cx - px) * 0.5, v: 18 });
		go();
	});
	new IntersectionObserver((es) => {
		for (const e of es) visible = e.isIntersecting;
		go();
	}).observe(box);
	document.addEventListener("visibilitychange", go);
})();
