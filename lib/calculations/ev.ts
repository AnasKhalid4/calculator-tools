import { evSchema, type EvInput } from "../validation/ev-schema";
import { D } from "./shared";
import { fuelCost } from "./fuel";

/** The energy in a gallon of gasoline, in kWh: EPA's figure behind MPGe. */
export const kwhPerGallon = 33.7;
/** kWh per 100 miles from an MPGe rating. */
export const kwh100FromMpge = (mpge: number) => new D(kwhPerGallon).mul(100).div(mpge).toNumber();

export function calculateEv(input: EvInput) {
  const d = evSchema.parse(input),
    perMileKwh = new D(d.kwh100).div(100),
    homeRate = new D(d.rate).div(100),
    awayPart = new D(d.awayShare).div(100),
    awayRate = d.awayRate ?? 0;
  /** Charging and gas cost for a number of miles, at the same home and away split. */
  const costs = (miles: number) => {
    const kwh = perMileKwh.mul(miles),
      homeKwh = kwh.mul(new D(1).minus(awayPart)),
      awayKwh = kwh.mul(awayPart),
      home = homeKwh.mul(homeRate),
      away = awayKwh.mul(awayRate),
      charging = home.plus(away),
      gas = fuelCost(miles, d.mpg, d.gas);
    return {
      miles,
      kwh: kwh.toNumber(),
      homeKwh: homeKwh.toNumber(),
      awayKwh: awayKwh.toNumber(),
      home: home.toNumber(),
      away: away.toNumber(),
      charging: charging.toNumber(),
      gas: gas.toNumber(),
      /** Positive when charging costs less than gas. */
      saved: gas.minus(charging).toNumber(),
    };
  };
  const month = costs(d.miles),
    fullKwh = perMileKwh.mul(d.range),
    perMile = new D(month.charging).div(d.miles),
    gasPerMile = new D(d.gas).div(d.mpg);
  return {
    month,
    year: new D(month.charging).mul(12).toNumber(),
    gasYear: new D(month.gas).mul(12).toNumber(),
    savedYear: new D(month.saved).mul(12).toNumber(),
    /** Cents a mile. */
    centsPerMile: perMile.mul(100).toNumber(),
    gasCentsPerMile: gasPerMile.mul(100).toNumber(),
    fullKwh: fullKwh.toNumber(),
    fullCharge: fullKwh.mul(homeRate).toNumber(),
    /** Home price in cents per kWh at which charging costs as much as gas. */
    evenRate: gasPerMile.div(perMileKwh).mul(100).toNumber(),
    /** Gas price per gallon at which gas costs as much as charging. */
    evenGas: perMile.mul(d.mpg).toNumber(),
    costs,
  };
}
