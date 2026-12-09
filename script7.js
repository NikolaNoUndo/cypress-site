(function() {
	// Index 7's behaviour (Index 5's, with the tactile drawings). On narrow screens the sidebar is a bar, and Menu opens the links.
	const toggle = document.querySelector(".side-toggle");
	const nav = document.querySelector(".side-nav");
	if (toggle && nav) toggle.addEventListener("click", () => {
		const open = nav.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(open));
	});

	// The sidebar's track: a straight hairline beside this page's sections, from the top of the
	// first to the foot of the last. The section whose top has passed a line a third of the way
	// down the window is the current one: its name turns ink, and the bar on the track sits beside
	// it, as tall as the name, gliding there when the section changes (style7.css).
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

	// The drawings play in the first time each comes into view (style7.css): the documents settle,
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

// The hero (Index 7): a floor of text characters in perspective under a retailer's reply. The
// floor is a hex mesh seen at a low angle, each cell drawn as the character that follows its edge
// on screen (- / | \), drifting slowly toward the viewer. Each reply that comes in sends a
// vermilion ring out across the floor from the node where Cypress filed the dispute. With reduced
// motion the floor stands still and the first reply stays.
(() => {
	const hero = document.querySelector(".as-hero");
	if (!hero) return;
	const canvas = hero.querySelector(".as-floor");
	const ctx = canvas.getContext("2d");
	const W = 1000, H = 500, S = 2;
	canvas.width = W * S;
	canvas.height = H * S;
	const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window;

	// The view: the horizon, the floor's first row, the focal length and depth scale.
	const CX = W / 2, HY = 100, Y0 = 228, F = 130, K = 1450;
	const CW = 7.5, RH = 14; // a character cell
	const R = 2.4, SQ3 = Math.sqrt(3), AP = R * SQ3 / 2; // the hexes: circumradius and apothem
	const NORMALS = [[SQ3 / 2, 0.5], [0, 1], [-SQ3 / 2, 0.5]];
	const NODE = [CX, 315]; // where the dispute was filed, on screen
	const zNode = K / (NODE[1] - HY);
	const STONES = [[-5.5, 9], [4.6, 6.4], [-2.6, 5.1], [7.8, 12.5], [-9, 14], [-13, 8.2], [12.5, 10], [16, 15.5]]; // on the floor (x, depth)
	const ink = (a) => `rgba(20,20,20,${a.toFixed(3)})`;
	const hot = (a) => `rgba(226,70,31,${a.toFixed(3)})`;
	const smooth = (e0, e1, v) => {
		const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
		return t * t * (3 - 2 * t);
	};
	const hash = (a, b) => {
		const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
		return h - Math.floor(h);
	};

	const draw = (offset, ring) => {
		ctx.setTransform(S, 0, 0, S, 0, 0);
		ctx.clearRect(0, 0, W, H);
		ctx.font = `12px ${getComputedStyle(hero).getPropertyValue("--font-sans") || "sans-serif"}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		for (let sy = Y0; sy < H - 4; sy += RH) {
			const z = K / (sy - HY);
			const half = 270 + (sy - Y0) * 0.85; // the floor widens toward the viewer
			const rowFade = smooth(Y0 - 8, Y0 + 70, sy) * (1 - smooth(H - 50, H, sy));
			const t = (z * CW) / F * 0.8; // how close to an edge counts, in world units
			for (let sx = CW / 2; sx < W; sx += CW) {
				const dx = Math.abs(sx - CX);
				if (dx > half) continue;
				const fade = rowFade * (1 - smooth(half * 0.6, half, dx));
				if (fade <= 0.01) continue;
				const x = ((sx - CX) * z) / F, zz = z + offset;
				// The nearest hex centre (flat-topped), then how near the point is to its edge.
				const q = ((2 / 3) * x) / R, r = ((-1 / 3) * x + (SQ3 / 3) * zz) / R;
				let rx = Math.round(q), rz = Math.round(r), ry = Math.round(-q - r);
				const ex = Math.abs(rx - q), ez = Math.abs(rz - r), ey = Math.abs(ry + q + r);
				if (ex > ey && ex > ez) rx = -ry - rz;
				else if (ez > ey) rz = -rx - ry;
				const px = x - R * 1.5 * rx, pz = zz - R * SQ3 * (rz + rx / 2);
				let best = 0, bi = 0;
				NORMALS.forEach(([nx, nz], i) => {
					const d = Math.abs(px * nx + pz * nz);
					if (d > best) (best = d), (bi = i);
				});
				// The ring: a vermilion band running out from the node.
				let hotA = 0;
				if (ring) {
					const d = Math.hypot(x, z - zNode);
					hotA = Math.max(0, 1 - Math.abs(d - ring.r) / 0.9) * ring.a;
				}
				let ch = "";
				let a = 0.36;
				if (AP - best < t) {
					// The edge's direction on screen picks the character.
					const [nx, nz] = NORMALS[bi];
					const ux = -nz, uz = nx;
					const dsx = F * (ux / z - (x * uz) / (z * z)), dsy = (-K * uz) / (z * z);
					let ang = Math.atan2(dsy, dsx);
					if (ang < 0) ang += Math.PI;
					const P = Math.PI;
					ch = ang < P / 8 || ang > (7 * P) / 8 ? "-" : ang < (3 * P) / 8 ? "\\" : ang < (5 * P) / 8 ? "|" : "/";
				} else {
					const h = hash(Math.floor(x * 1.3), Math.floor(zz * 1.3));
					if (h < 0.09) (ch = h < 0.045 ? "." : "`"), (a = 0.24);
				}
				if (!ch) continue;
				ctx.fillStyle = ink(a * fade);
				ctx.fillText(ch, sx, sy);
				if (hotA > 0.02) {
					ctx.fillStyle = hot(hotA * fade);
					ctx.fillText(ch, sx, sy);
				}
			}
		}
		// The stones: small squares lying on the floor, drifting with it.
		const period = 18;
		for (const [x, z0] of STONES) {
			let z = (((z0 - offset) % period) + period) % period + 3.6;
			const sy = HY + K / z;
			if (sy < Y0 + 10 || sy > H - 20) continue;
			const sx = CX + (F * x) / z;
			if (Math.abs(sx - CX) > (270 + (sy - Y0) * 0.85) * 0.75) continue;
			const size = Math.max(4, Math.min(9, 42 / z));
			ctx.fillStyle = ink(0.2 * smooth(Y0 + 10, Y0 + 60, sy));
			ctx.fillRect(Math.round(sx - size / 2), Math.round(sy - size / 2), size, size);
		}
	};

	// The replies, one after another: retailer, claim, what happened, the cash, PO and day.
	const replies = [
		["walmart", "Walmart Retail Link", "Claim 88214", "Deduction reversed. Credit issued on remittance 7790.", "+$4,186.20", "PO 4471 · Day 19"],
		["target", "Target Partners Online", "Claim 30517", "Shortage claim approved. Repaid on the next remittance.", "+$2,392.00", "PO 5528 · Day 12"],
		["amazon", "Amazon Vendor Central", "Claim 77105", "Chargeback reversed. Credit applied to the next payment.", "+$1,872.40", "PO 6620 · Day 14"],
		["cvs", "CVS Supplier Portal", "Claim 40391", "Pricing deduction reversed at the agreed cost.", "+$3,310.00", "PO 2187 · Day 21"],
	];
	const card = hero.querySelector(".as-card");
	// Each retailer's mark, on a 52-unit tile in its own colours.
	const petal = "M-1.4 -4.2L-2.6 -14A2.6 2.6 0 0 1 2.6 -14L1.4 -4.2A1.4 1.4 0 0 1 -1.4 -4.2Z";
	const LOGOS = {
		walmart: `<rect width="52" height="52" fill="#0071ce"/><g transform="translate(26 26)" fill="#ffc220">${[0, 60, 120, 180, 240, 300].map((r) => `<path d="${petal}" transform="rotate(${r})"/>`).join("")}</g>`,
		target: `<rect width="52" height="52" fill="#fff"/><circle cx="26" cy="26" r="20" fill="#cc0000"/><circle cx="26" cy="26" r="13.5" fill="#fff"/><circle cx="26" cy="26" r="7" fill="#cc0000"/>`,
		amazon: `<rect width="52" height="52" fill="#232f3e"/><path d="M11 29Q26 39 41 29" fill="none" stroke="#ff9900" stroke-width="4" stroke-linecap="round"/><path d="M35.5 26.5L41.5 28.6L39.6 34.6" fill="none" stroke="#ff9900" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
		cvs: `<rect width="52" height="52" fill="#fff"/><path d="M26 40C10 29 9 17 17 14C21 12.5 24.5 14.5 26 18C27.5 14.5 31 12.5 35 14C43 17 42 29 26 40Z" fill="#cc0000"/>`,
	};
	const logo = (k) => `<svg viewBox="0 0 52 52" aria-hidden="true">${LOGOS[k]}</svg>`;
	const fields = [".as-chip", ".as-sender", ".as-claim", ".as-msg", ".as-amt", ".as-ref"].map((sel) => card.querySelector(sel));
	const label = (r) => `A retailer's portal answers a dispute Cypress filed: ${r[1].split(" ")[0]} replies, ${r[3].toLowerCase()} ${r[4].slice(1)} comes back. Under the reply, a floor of text characters stretches away, with the point where Cypress filed it marked.`;

	const start = () => {
		if (!motion) {
			draw(0, null);
			return;
		}
		hero.classList.add("as-armed");
		let visible = false, raf = 0, last = 0, offset = 0, ringAt = -1, reply = 0, nextAt = 0, began = 0;
		const RING = 2600, EVERY = 6000;
		const frame = (now) => {
			raf = 0;
			if (!visible || document.hidden) return;
			if (!began) (began = now), (ringAt = now + 1500), (nextAt = now + 1500 + EVERY);
			if (now - last >= 33) {
				offset += Math.min(0.1, (now - (last || now)) / 1000) * 0.3;
				last = now;
				let ring = null;
				if (ringAt > 0 && now >= ringAt) {
					const p = (now - ringAt) / RING;
					if (p < 1) ring = { r: 0.5 + p * 22, a: 0.9 * (1 - p) };
				}
				draw(offset, ring);
			}
			if (now >= nextAt) {
				// The next reply: the card fades out, takes the new one, fades back in; then its ring.
				nextAt = now + EVERY;
				card.classList.add("is-swap");
				setTimeout(() => {
					reply = (reply + 1) % replies.length;
					replies[reply].forEach((v, i) => (i ? (fields[i].textContent = v) : (fields[0].innerHTML = logo(v))));
					hero.setAttribute("aria-label", label(replies[reply]));
					card.classList.remove("is-swap");
				}, 320);
				ringAt = now + 700;
			}
			raf = requestAnimationFrame(frame);
		};
		const go = () => {
			if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
		};
		new IntersectionObserver((entries) => {
			for (const entry of entries) {
				visible = entry.isIntersecting;
				if (visible) hero.classList.add("is-on"), (last = 0);
				go();
			}
		}, { threshold: 0.2 }).observe(hero);
		document.addEventListener("visibilitychange", () => ((last = 0), go()));
		draw(0, null);
	};
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
	else start();
})();
