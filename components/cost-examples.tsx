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
          These three-year examples change only the repair quote. They assume a $5,000 current-car
          sale value, a $22,000 cash replacement, $1,800 in acquisition fees, and 12,000 miles per
          year. All other starting inputs stay the same.
        </p>
        <ExampleTable
          caption="Estimated net ownership cost over three years"
          headers={["Repair quote", "Keep the car", "Replace the car"]}
          rows={rows}
        />
        <p>
          Keeping the car costs less in these examples, even at the highest quote. This is a result
          of these inputs, not a rule for every car. A shorter usable life, larger future repairs,
          or different resale values can change the comparison.
        </p>
      </section>
    );
  }
  if (id === "rent") {
    const rows = [40000, 60000, 80000].map((income) => {
      const result = calculateRent({ ...rentDefault, income });
      return [money(income), money(result.rentBenchmark)];
    });
    const move = calculateRent({
      ...rentDefault,
      proration: "custom",
      customRent: 900,
      lastMonth: 1800,
      application: 50,
      admin: 200,
      petDeposit: 300,
      utilitySetup: 150,
      moving: 500,
    });
    return (
      <section className="cost-examples">
        <h3>How much rent can you afford on your salary?</h3>
        <p>
          These examples allocate 30% of gross income to total housing, then subtract $200 for
          utilities and $25 for renters insurance each month. They are rent-only benchmarks before a
          check against actual take-home cash flow.
        </p>
        <ExampleTable
          caption="Income-based rent examples with $225 in other monthly housing costs"
          headers={["Annual gross income", "Monthly rent benchmark"]}
          rows={rows}
        />
        <h3>Apartment move-in cost example</h3>
        <p>
          For a $1,800 apartment, this example includes $900 of custom prorated rent, a $1,800
          security deposit, $1,800 last month’s rent, a $50 application fee, a $200 administration
          fee, a $300 pet deposit, $150 of utility setup, and $500 for moving.
        </p>
        <p>
          The resulting cash needed before move-in is <strong>{money(move.moveIn)}</strong>.
          Deposits affect upfront cash even when refundable. These illustrative charges are not a
          statement about what a landlord may legally collect.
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
        <h3>Space heater and annual-kWh running cost examples</h3>
        <p>
          All examples use the EIA U.S. residential average of {defaults.electricity.rate}¢/kWh for{" "}
          {eiaPeriodLabel} and one appliance. Heater examples assume constant draw for the stated
          hours, 30 days per month, repeated for 12 months. The annual-label example uses 550 kWh
          over a whole year and divides its annual cost by 12.
        </p>
        <ExampleTable
          caption="Illustrative appliance energy costs; fixed bill charges excluded"
          headers={["Usage example", "Per month", "Per year"]}
          rows={rows}
        />
        <p>
          The label example can represent a cycling appliance such as a refrigerator; 550 kWh is an
          editable example, not a typical-use claim. Check the device’s own label. For a heater with
          a thermostat, count the time it actually draws power.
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
        Assume 15 one-way miles, 35 one-way minutes, 48 working weeks, 30 MPG, $3.50 per gallon, $10
        daily parking, $4 daily tolls, and a $0.10-per-mile wear allowance. No employer
        reimbursement is included.
      </p>
      <ExampleTable
        caption="Same-route hybrid and return-to-office comparison"
        headers={["Office days/week", "Annual direct cost", "Annual travel hours"]}
        rows={[
          ["3 days", money(hybrid.direct), number(hybrid.hours, 0)],
          ["5 days", money(full.direct), number(full.hours, 0)],
        ]}
      />
      <p>
        The two extra office days add <strong>{money(hybrid.cashSaved)} per year</strong> in modeled
        direct costs, including wear, and <strong>{number(hybrid.hoursSaved, 0)} hours</strong> of
        travel. Assigned time value is separate from those dollars. The example does not count
        childcare, meals, or home-office expenses.
      </p>
    </section>
  );
}
