import { commuteSchema, type CommuteInput } from "../validation/schemas";
import { D } from "./shared";
import { fuelCost } from "./fuel";
export function commuteScenario(d: CommuteInput, days: number) {
  const officeDays = new D(days).mul(d.weeks),
    miles = new D(d.distance).mul(2).mul(officeDays),
    fuel = fuelCost(miles, d.mpg, d.gas),
    parking = officeDays.mul(d.parking),
    tolls = officeDays.mul(d.tolls),
    wear = miles.mul(d.wear);
  const beforeBenefit = fuel.plus(parking).plus(tolls).plus(wear),
    benefit = D.min(beforeBenefit, d.benefit),
    direct = beforeBenefit.minus(benefit),
    hours = new D(d.minutes).mul(2).mul(officeDays).div(60),
    timeCost = hours.mul(d.timeValue);
  return {
    days,
    officeDays: officeDays.toNumber(),
    miles: miles.toNumber(),
    fuel: fuel.toNumber(),
    parking: parking.toNumber(),
    tolls: tolls.toNumber(),
    wear: wear.toNumber(),
    benefit: benefit.toNumber(),
    unusedBenefit: new D(d.benefit).minus(benefit).toNumber(),
    direct: direct.toNumber(),
    monthly: direct.div(12).toNumber(),
    hours: hours.toNumber(),
    timeCost: timeCost.toNumber(),
    combined: direct.plus(timeCost).toNumber(),
  };
}
export function calculateCommute(input: CommuteInput) {
  const d = commuteSchema.parse(input),
    current = commuteScenario(d, d.days),
    five = commuteScenario(d, 5),
    offer = commuteScenario(d, d.offerDays);
  return {
    ...current,
    scenarios: [1, 2, 3, 4, 5].map((n) => commuteScenario(d, n)),
    cashSaved: new D(five.direct).minus(current.direct).toNumber(),
    hoursSaved: new D(five.hours).minus(current.hours).toNumber(),
    milesSaved: new D(five.miles).minus(current.miles).toNumber(),
    combinedSaved: new D(five.combined).minus(current.combined).toNumber(),
    transit:
      d.transitMonthly === null
        ? null
        : {
            annual: new D(d.transitMonthly).mul(12).toNumber(),
            hours: new D(d.transitMinutes).mul(2).mul(current.officeDays).div(60).toNumber(),
            savings: new D(current.direct).minus(new D(d.transitMonthly).mul(12)).toNumber(),
          },
    offer:
      d.offerRaise === null
        ? null
        : {
            extraCommute: new D(offer.direct).minus(current.direct).toNumber(),
            net: new D(d.offerRaise).minus(new D(offer.direct).minus(current.direct)).toNumber(),
            extraHours: new D(offer.hours).minus(current.hours).toNumber(),
          },
  };
}
