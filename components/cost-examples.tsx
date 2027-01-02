import { calculateSplit } from "@/lib/calculations/split";
import { splitDefault, dollars } from "@/lib/split-tool";
import type { ToolId } from "@/lib/catalog";
import { carDefault, rentDefault, commuteDefault, defaults } from "@/lib/defaults";
import { eiaPeriodLabel } from "@/lib/eia-period";
import { calculateCar } from "@/lib/calculations/car";
import { calculateRent } from "@/lib/calculations/rent";
import { calculateAppliance } from "@/lib/calculations/electricity";
import { calculateCommute } from "@/lib/calculations/commute";
import { money, number } from "@/lib/results";
import { calculateTrip } from "@/lib/calculations/trip";
import { tripToolDefault, usGas, gasWeek, perGallon } from "@/lib/trip-tool";
import { calculatePay } from "@/lib/calculations/salary";
import { payToolDefault } from "@/lib/salary-tool";
import { moveInCash, moveInExample } from "@/lib/search-content";

import { calculateMileage } from "@/lib/calculations/mileage";
import { irsPeriods, mileageToolDefault, perMile, periodName } from "@/lib/mileage-tool";
import { calculateEv } from "@/lib/calculations/ev";
import { cheapestHome, dearestHome, evToolDefault, usHomePrice } from "@/lib/ev-tool";

// Salary ↔ hourly examples: wages and salaries chosen as round examples, not averages.
export const payExampleWages = [15, 20, 25, 30];
export const payExampleSchedules = [
  { hours: 40, weeks: 52, label: "40 hours, 52 paid weeks" },
  { hours: 40, weeks: 50, label: "40 hours, 50 paid weeks" },
  { hours: 32, weeks: 52, label: "32 hours, 52 paid weeks" },
];
export const payExampleSalaries = [40000, 50000, 60000, 75000, 100000];

function ExampleTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className="cost-example-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headers.map((h) => (
            <th scope="col" key={h}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, ...cells]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {cells.map((cell, i) => (
              <td key={i}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Server-rendered illustrations share the interactive tools' production engines.
export function CostExamples({ id }: { id: ToolId }) {
  if (id === "mileage") {
    const periods = irsPeriods.slice(0, 3);
    const milesRows = [100, 250, 500, 1000, 5000].map((miles) => [
      `${number(miles)} miles`,
      ...periods.map((p) =>
        money(calculateMileage({ ...mileageToolDefault, miles, period: p.id }).paid, 2),
      ),
    ]);
    const thousand = calculateMileage({ ...mileageToolDefault, miles: 1000 });
    const rateRows = [30, 40, 50, 60, irsPeriods[0].business].map((cents) => {
      const row = thousand.atRate(cents);
      return [
        perMile(cents) + (cents === irsPeriods[0].business ? " (IRS)" : ""),
        money(row.paid, 2),
        money(row.left, 2),
      ];
    });
    return (
      <section className="cost-examples">
        <h3>What work miles pay at the IRS rate</h3>
        <p>
          Miles × the IRS business rate for the dates you drove. Parking and tolls for work come on
          top.
        </p>
        <ExampleTable
          caption="Mileage pay at the IRS business rate"
          headers={[
            "Work miles",
            ...periods.map((p) => `${periodName(p.id)}: ${perMile(p.business)}`),
          ]}
          rows={milesRows}
        />
        <h3>What different rates leave after gas and upkeep</h3>
        <p>
          For 1,000 miles in a car that gets {mileageToolDefault.mpg} MPG, gas is{" "}
          {money(thousand.gas, 2)} at EIA’s U.S. average of {perGallon(usGas.value)} a gallon (week
          of {gasWeek}). Maintenance, repairs and tires are {money(thousand.upkeep, 2)} at AAA’s
          average of {perMile(mileageToolDefault.upkeep)} a mile. What’s left goes toward insurance,
          registration and the value the car loses.
        </p>
        <ExampleTable
          caption="1,000 work miles at five rates"
          headers={["Rate per mile", "Mileage pay", "Left after gas and upkeep"]}
          rows={rateRows}
        />
        <p>
          In this car, a rate below {perMile(thousand.breakEvenCents, 1)} a mile doesn’t even cover
          gas and upkeep.
        </p>
      </section>
    );
  }
  if (id === "split") {
    const r = calculateSplit(splitDefault);
    return (
      <section className="cost-examples">
        <h3>How much more does the larger room cost?</h3>
        <p>
          Suppose A has 150 square feet and takes home $3,000 a month. B has 100 square feet and
          takes home $4,500. They split $100 in utilities equally. Only A pays $75 for parking.
        </p>
        <ExampleTable
          caption="Monthly totals with $1,800 rent, utilities and parking"
          headers={["Rent split", "A pays", "B pays"]}
          rows={[r.equal, r.area!, r.income!].map((values, i) => [
            ["Equal", "Bedroom area", "Take-home pay"][i],
            ...values.map(dollars),
          ])}
        />
        <p>
          By size, A pays {dollars(r.area![0] - r.equal[0])} more than an equal split. By pay, A
          pays {dollars(r.equal[0] - r.income![0])} less. Each row covers {dollars(r.total)}.
          Picking the lower amount for each person would leave{" "}
          {dollars(r.total - r.income![0] - r.area![1])} unpaid.
        </p>
      </section>
    );
  }
  if (id === "ev") {
    const places = [
      { name: cheapestHome.state, rate: cheapestHome.value },
      { name: "U.S. average", rate: usHomePrice.value },
      { name: dearestHome.state, rate: dearestHome.value },
    ];
    const evRows = [25, 30, 35, 45].map((kwh100) => [
      `${kwh100} kWh per 100 miles`,
      ...places.map(({ rate }) =>
        money(calculateEv({ ...evToolDefault, kwh100, rate, rateSource: "own" }).month.charging, 2),
      ),
    ]);
    const gasRows = [20, 25, 30, 40, 50].map((mpg) => [
      `${mpg} MPG`,
      money(calculateEv({ ...evToolDefault, mpg }).month.gas, 2),
    ]);
    const opening = calculateEv(evToolDefault);
    return (
      <section className="cost-examples">
        <h3>What charging for 1,000 miles costs</h3>
        <p>
          At EIA’s average home prices for {eiaPeriodLabel}, in the cheapest state, the whole U.S.
          and the most expensive state. The more kWh per 100 miles, the more electricity the car
          uses.
        </p>
        <ExampleTable
          caption="Home charging for 1,000 miles, by car and price per kWh"
          headers={["The car uses", ...places.map((p) => `${p.name}: ${p.rate}¢`)]}
          rows={evRows}
        />
        <h3>What the same 1,000 miles cost in gas</h3>
        <p>
          At EIA’s U.S. average of {perGallon(usGas.value)} a gallon for the week of {gasWeek}.
        </p>
        <ExampleTable
          caption="Gas for 1,000 miles, by fuel economy"
          headers={["Gas car", "Gas"]}
          rows={gasRows}
        />
        <p>
          An EV that uses {evToolDefault.kwh100} kWh per 100 miles costs as much to run as a{" "}
          {evToolDefault.mpg} MPG car only when electricity reaches{" "}
          <strong>{number(opening.evenRate, 1)}¢ per kWh</strong>.
        </p>
      </section>
    );
  }
  if (id === "salary") {
    const wageRows = payExampleWages.map((amount) => [
      money(amount, 2) + " an hour",
      ...payExampleSchedules.map((s) =>
        money(
          calculatePay({ ...payToolDefault, amount, hours: s.hours, weeks: s.weeks }).annual,
          2,
        ),
      ),
    ]);
    const salaryRows = payExampleSalaries.map((amount) => {
      const at40 = calculatePay({ ...payToolDefault, amount, period: "year" });
      const at45 = calculatePay({ ...payToolDefault, amount, period: "year", hours: 45 });
      return [
        money(amount) + " a year",
        money(at40.perPaidHour, 2),
        money(at45.perPaidHour, 2),
        money(at40.biweekly, 2),
      ];
    });
    return (
      <section className="cost-examples">
        <h3>What an hourly wage comes to in a year</h3>
        <p>
          Yearly pay before tax for four example wages on three schedules. The wages are round
          examples, not averages for any job or place. Paid weeks are the weeks you’re paid for, so
          50 means two unpaid weeks.
        </p>
        <ExampleTable
          caption="Yearly pay before tax by hourly wage and schedule, no overtime"
          headers={["Hourly wage", ...payExampleSchedules.map((s) => s.label)]}
          rows={wageRows}
        />
        <h3>What a salary pays per hour</h3>
        <p>
          The same salary at 40 and at 45 hours a week, 52 paid weeks, before tax. The extra hours
          don’t change the salary, so each hour pays less. The last column is the salary ÷ 26.
        </p>
        <ExampleTable
          caption="Pay per hour and per two-week paycheck, before tax, for example salaries"
          headers={["Salary", "Per hour at 40 hours", "Per hour at 45 hours", "Every two weeks"]}
          rows={salaryRows}
        />
      </section>
    );
  }
  if (id === "trip") {
    const mpgs = [25, 30, 40];
    const rows = [100, 250, 500].map((distance) => [
      `${number(distance)} miles each way`,
      ...mpgs.map((mpg) => money(calculateTrip({ ...tripToolDefault, distance, mpg }).fuel, 2)),
    ]);
    const weekend = calculateTrip({ ...tripToolDefault, distance: 150, people: 4 });
    return (
      <section className="cost-examples">
        <h3>How much gas does a round trip cost?</h3>
        <p>
          Round-trip gas at EIA’s U.S. average of {perGallon(usGas.value)} a gallon for the week of{" "}
          {gasWeek}, the price this calculator opens on. Distances and MPG are examples, not typical
          trips.
        </p>
        <ExampleTable
          caption={`Round-trip gas cost by distance and fuel economy at ${perGallon(usGas.value)} a gallon`}
          headers={["Trip", ...mpgs.map((mpg) => `At ${mpg} MPG`)]}
          rows={rows}
        />
        <h3>Splitting the gas</h3>
        <p>
          A 150-mile-each-way round trip at 30 MPG uses {number(weekend.gallons, 1)} gallons, or{" "}
          {money(weekend.fuel, 2)} at that price. Four people splitting it, driver included, pay{" "}
          <strong>{money(weekend.shares[3].everyone!, 2)}</strong> each; if the three passengers
          cover it, each pays <strong>{money(weekend.shares[3].passengers!, 2)}</strong>.
        </p>
      </section>
    );
  }
  if (id === "car") {
    const rows = [1500, 3000, 5000].map((repair) => {
      const result = calculateCar({ ...carDefault, repair });
      return [money(repair), money(result.keep, 2), money(result.replace, 2)];
    });
    return (
      <section className="cost-examples">
        <h3>Repair or replace a car: what changes with a higher repair bill?</h3>
        <p>
          Only the repair quote changes here. The car would sell for {money(carDefault.sale)} today,
          the replacement costs {money(carDefault.purchase)} in cash plus {money(carDefault.fees)}{" "}
          in taxes and fees, and you drive {number(carDefault.miles)} miles a year for{" "}
          {carDefault.years} years.
        </p>
        <ExampleTable
          caption={`Cost of keeping or replacing the car over ${carDefault.years} years`}
          headers={["Repair quote", "Keep the car", "Replace the car"]}
          rows={rows}
        />
        <p>
          Keeping the car costs less here, even at the highest quote. That comes from these numbers;
          it isn’t a rule for every car. A shorter life, bigger repairs later or different resale
          values can turn it around.
        </p>
      </section>
    );
  }
  if (id === "rent") {
    const rows = [40000, 60000, 80000].map((income) => {
      const result = calculateRent({ ...rentDefault, income });
      return [money(income), money(result.rentBenchmark)];
    });
    return (
      <section className="cost-examples">
        <h3>How much rent can you afford on your salary?</h3>
        <p>
          These keep all housing costs at {rentDefault.benchmark}% of pay before tax, then take off{" "}
          {money(rentDefault.utilities)} for utilities and {money(rentDefault.insurance)} for
          renters insurance. What’s left is the rent. Check it against your take-home pay too.
        </p>
        <ExampleTable
          caption={`Rent at ${rentDefault.benchmark}% of income, after ${money(rentDefault.utilities + rentDefault.insurance)} a month of other housing costs`}
          headers={["Yearly pay before tax", "Rent a month"]}
          rows={rows}
        />
        <h3>What it takes to move into a {money(moveInExample.rent)} apartment</h3>
        <p>
          Say you pay {money(moveInExample.customRent)} of prorated rent, a{" "}
          {money(moveInExample.security)} security deposit, {money(moveInExample.lastMonth)} for the
          last month, a {money(moveInExample.application)} application fee, a{" "}
          {money(moveInExample.admin)} administration fee, a {money(moveInExample.petDeposit)} pet
          deposit, {money(moveInExample.utilitySetup)} to set up utilities and{" "}
          {money(moveInExample.moving)} for moving. That’s <strong>{money(moveInCash)}</strong>{" "}
          before you get the keys.
        </p>
        <p>
          Deposits count because you need the cash up front, even if it comes back. The charges are
          examples, not a statement of what a landlord may legally collect.
        </p>
      </section>
    );
  }
  if (id === "electricity") {
    const appliance = defaults.electricity.appliances[0];
    const rows = [
      { ...appliance, name: "1,500 W heater · 2 hours/day", hours: 2 },
      { ...appliance, name: "1,500 W heater · 5 hours/day", hours: 5 },
      { ...appliance, name: "550 kWh/year label example", mode: "annual" as const, annualKwh: 550 },
    ].map((item) => {
      const result = calculateAppliance(item, defaults.electricity.rate);
      return [item.name, money(result.monthlyCost, 2), money(result.annualCost, 2)];
    });
    return (
      <section className="cost-examples">
        <h3>What a space heater and a 550 kWh appliance cost to run</h3>
        <p>
          All three use EIA’s average price for U.S. homes, {defaults.electricity.rate}¢ per kWh in{" "}
          {eiaPeriodLabel}. The heater runs at full power for the hours shown, 30 days a month, all
          year. The last row is an appliance whose label says 550 kWh a year.
        </p>
        <ExampleTable
          caption="Running cost at the U.S. average price"
          headers={["Appliance", "Per month", "Per year"]}
          rows={rows}
        />
        <p>
          The 550 kWh row could be a refrigerator, but it’s an example, not an average. Use the
          number on your own label. For a heater with a thermostat, count only the hours it draws
          power.
        </p>
      </section>
    );
  }
  const hybrid = calculateCommute(commuteDefault);
  const full = calculateCommute({ ...commuteDefault, days: 5 });
  return (
    <section className="cost-examples">
      <h3>What does returning from three to five office days cost?</h3>
      <p>
        The route is {commuteDefault.distance} miles and {commuteDefault.minutes} minutes each way,{" "}
        {commuteDefault.weeks} weeks a year. The car gets {commuteDefault.mpg} MPG at{" "}
        {money(commuteDefault.gas, 2)} a gallon. Parking is {money(commuteDefault.parking)} and
        tolls are {money(commuteDefault.tolls)} a day, and wear is counted at{" "}
        {money(commuteDefault.wear, 2)} a mile. The employer pays nothing back.
      </p>
      <ExampleTable
        caption="The same route, three or five days a week"
        headers={["Office days a week", "Cost a year", "Travel hours a year"]}
        rows={[
          ["3 days", money(hybrid.direct), number(hybrid.hours, 0)],
          ["5 days", money(full.direct), number(full.hours, 0)],
        ]}
      />
      <p>
        The two extra office days add <strong>{money(hybrid.cashSaved)} a year</strong>, wear
        included, and <strong>{number(hybrid.hoursSaved, 0)} hours</strong> of travel. Childcare,
        meals and home-office costs aren’t counted.
      </p>
    </section>
  );
}
