/*
  Portfolio demo adapter.
  The original app runs inside Claude, which provides AI fare estimates,
  saved-trip storage, and file downloads through claude.use(...).
  On GitHub Pages none of that exists, so this shim stands in:
  - "sample" returns clearly labeled sample estimates generated locally
    from the trip details in the prompt, so the full results view works.
  - "downloads" saves exports with a normal browser download.
  - "db" and "user" are unavailable, so saving and share codes stay off,
    exactly as the app already handles.
  The app code itself (app.js) is unchanged.
*/
(function () {
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }
  function fare(seed, base) {
    var n = hash(seed) % 140;
    return Math.round((base + n) / 1) - 1;
  }
  function shift(dateStr, days) {
    var d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function trio(seed, date, base) {
    return {
      day_before: { date: shift(date, -1), price: fare(seed + "b" + date, base) },
      selected: { date: date, price: fare(seed + "s" + date, base + 25) },
      day_after: { date: shift(date, 1), price: fare(seed + "a" + date, base + 10) }
    };
  }

  function estimate(promptText) {
    var p = promptText || "";
    var travelers = (p.match(/Trip for (\d+) travelers/) || [])[1] || "4";
    var simple = p.match(/From (.+?) to (.+?), departing (\d{4}-\d{2}-\d{2})(?:, returning (\d{4}-\d{2}-\d{2}))?/);
    var legs = [];
    var legRe = /Leg \d+: (.+?) to (.+?) on (\d{4}-\d{2}-\d{2})/g, m;
    while ((m = legRe.exec(p)) !== null) legs.push({ o: m[1], d: m[2], date: m[3] });
    var staying = (p.match(/Staying at: (.+)/) || [])[1];
    var dest = legs.length ? legs[legs.length - 1].d : (simple ? simple[2] : "your destination");
    var origin = legs.length ? legs[0].o : (simple ? simple[1] : "home");
    var seed = origin + ">" + dest;
    var miles = 220 + (hash(seed) % 900);
    var applicable = miles <= 600;
    var gas = 3.1 + (hash(seed + "gas") % 90) / 100;

    var result = {
      destination: dest,
      best_months: ["April", "May", "September", "October"],
      best_time_note: "Shoulder-season weeks usually mean milder weather, thinner crowds, and softer hotel prices in " + dest + ".",
      hotels: staying ? {
        arrival_airport: dest,
        final_destination: staying,
        options: [
          { name: "The Meridian Hotel", neighborhood: "Downtown", distance_from_airport: "9 miles", stars: "4-star", price_per_night: 189, rating: "4.5", rooms_needed: Math.ceil(travelers / 2) },
          { name: "Juniper Suites", neighborhood: "Midtown", distance_from_airport: "11 miles", stars: "3-star", price_per_night: 142, rating: "4.2", rooms_needed: Math.ceil(travelers / 2) },
          { name: "Harborlight Inn", neighborhood: "Waterfront", distance_from_airport: "13 miles", stars: "3-star", price_per_night: 128, rating: "4.0", rooms_needed: Math.ceil(travelers / 2) }
        ],
        transport_note: "A rideshare from the airport runs about 25 minutes; the airport rail line stops two blocks from downtown.",
        hotel_recommendation: "For " + travelers + " people, Juniper Suites balances price and space best, with room to spread out after travel days."
      } : null,
      car_travel: {
        applicable: applicable,
        driving_distance_miles: miles,
        driving_time: Math.floor(miles / 62) + "h " + Math.round((miles % 62) / 62 * 60) + "m",
        reason_not_applicable: applicable ? "" : miles + " miles is over the 600-mile limit for a sensible drive.",
        current_gas_price_per_gallon: Math.round(gas * 100) / 100,
        fuel_estimates: [
          { vehicle_type: "Economy car", mpg: 35, one_way_cost: Math.round(miles / 35 * gas), round_trip_cost: Math.round(miles * 2 / 35 * gas) },
          { vehicle_type: "Average sedan/SUV", mpg: 28, one_way_cost: Math.round(miles / 28 * gas), round_trip_cost: Math.round(miles * 2 / 28 * gas) },
          { vehicle_type: "Large SUV/minivan", mpg: 20, one_way_cost: Math.round(miles / 20 * gas), round_trip_cost: Math.round(miles * 2 / 20 * gas) }
        ],
        rental_options: [
          { company: "Enterprise", car_class: "Midsize SUV", car_example: "Nissan Rogue or similar", price_per_day: 64, total_price: 64 * 4, features: "Unlimited miles, free cancellation" },
          { company: "Hertz", car_class: "Minivan", car_example: "Chrysler Pacifica or similar", price_per_day: 82, total_price: 82 * 4, features: "Seats 7, sliding doors" }
        ],
        best_value_index: 0,
        car_vs_fly_note: applicable
          ? "Driving splits one fuel bill across " + travelers + " people, while airfare multiplies per person. For this distance, driving is usually the cheaper total."
          : "At this distance, flying wins on both time and total cost for " + travelers + " people.",
        fuel_note: ""
      },
      recommendation: "For a group of " + travelers + ", compare the day-before and day-after fares first; shifting by one day is often the single biggest saving. Then weigh the drive-or-fly total, not the per-person fare.",
      data_note: "Portfolio demo: these are sample estimates generated locally, not live fares. Check live fares before booking."
    };

    if (legs.length) {
      var totalSel = 0, totalBest = 0;
      result.legs = legs.map(function (l, i) {
        var t = trio(l.o + ">" + l.d, l.date, 130 + i * 20);
        totalSel += t.selected.price;
        totalBest += Math.min(t.day_before.price, t.selected.price, t.day_after.price);
        return Object.assign({ label: l.o + " → " + l.d, flight_duration: "2h 40m", airlines: ["Delta", "American"] }, t);
      });
      result.total_selected = totalSel;
      result.total_best = totalBest;
      result.savings = totalSel - totalBest;
    } else if (simple) {
      result.flight_duration = "3h 15m";
      result.airlines = ["Delta", "United", "American"];
      result.outbound = trio(seed + "out", simple[3], 150);
      result.return = simple[4] ? trio(seed + "ret", simple[4], 140) : null;
    }
    return result;
  }

  window.claude = {
    use: function (name) {
      if (name === "sample") {
        return Promise.resolve(function (promptText) {
          return new Promise(function (resolve) {
            setTimeout(function () {
              resolve({ text: JSON.stringify(estimate(promptText)) });
            }, 900);
          });
        });
      }
      if (name === "downloads") {
        return Promise.resolve({
          save: function (opts) {
            var url = URL.createObjectURL(opts.data);
            var a = document.createElement("a");
            a.href = url; a.download = opts.filename;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            return Promise.resolve();
          }
        });
      }
      return Promise.reject(new Error(name + " unavailable in portfolio demo"));
    }
  };
})();
