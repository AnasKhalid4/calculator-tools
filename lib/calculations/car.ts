import { carSchema, type CarInput } from "../validation/schemas";
import { D, loan, finiteRatio } from "./shared";
export function calculateCar(input: CarInput) {
  const d = carSchema.parse(input);
  const oldFuel = new D(d.miles).div(d.oldMpg).mul(d.gas);
  const newFuel = new D(d.miles).div(d.newMpg).mul(d.gas);
  const principal =
    d.financing === "loan"
      ? D.max(0, new D(d.purchase).plus(d.fees).minus(d.sale).minus(d.downPayment)).toNumber()
      : 0;
  const finance = loan(principal, d.apr, d.term, d.years * 12);
  const keep = new D(d.repair)
    .plus(d.otherRepairs)
    .plus(new D(d.oldMaintenance).plus(d.oldInsurance).plus(oldFuel).mul(d.years))
    .plus(d.oldInterest)
    .minus(d.oldResidual);
  const replace = new D(d.purchase)
    .plus(d.fees)
    .plus(finance.interest)
    .minus(d.sale)
    .plus(new D(d.newMaintenance).plus(d.newInsurance).plus(newFuel).mul(d.years))
    .minus(d.newResidual);
  const difference = replace.minus(keep);
  return {
    oldFuel: oldFuel.toNumber(),
    newFuel: newFuel.toNumber(),
    keep: keep.toNumber(),
    keepPerYear: keep.div(d.years).toNumber(),
    keepPerMonth: keep.div(d.years * 12).toNumber(),
    replace: replace.toNumber(),
    difference: difference.toNumber(),
    monthlyDifference: difference
      .abs()
      .div(d.years * 12)
      .toNumber(),
    repairPercent: finiteRatio(d.repair, d.sale, 100),
    paymentEquivalent: finiteRatio(d.repair, finance.payment || d.replacementPayment),
    finance,
    principal,
    extraRepairDifference: difference.minus(2000).toNumber(),
    extraInsuranceDifference: difference.plus(new D(500).mul(d.years)).toNumber(),
    residualReduction: Math.min(2000, d.newResidual),
    lowerNewResidualDifference: difference.plus(Math.min(2000, d.newResidual)).toNumber(),
    betterMpgDifference: difference
      .plus(
        new D(d.miles)
          .div(d.newMpg + 5)
          .mul(d.gas)
          .minus(newFuel)
          .mul(d.years),
      )
      .toNumber(),
    lifeWarning: d.life < d.years,
    comparisonValid: d.life >= d.years,
  };
}
