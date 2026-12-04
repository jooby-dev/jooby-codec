/**
 * All downlink commands.
 *
 * @packageDocumentation
 */

// commands identical to MTX1
export * as activateRatePlan from '../../../mtx1/commands/downlink/activateRatePlan.js';
export * as getBv from '../../../mtx1/commands/downlink/getBv.js';
export * as getCorrectTime from '../../../mtx1/commands/downlink/getCorrectTime.js';
export * as getCurrentStatusMeter from '../../../mtx1/commands/downlink/getCurrentStatusMeter.js';
export * as getCurrentValues from '../../../mtx1/commands/downlink/getCurrentValues.js';
export * as getDateTime from '../../../mtx1/commands/downlink/getDateTime.js';
export * as getDayMaxDemand from '../../../mtx1/commands/downlink/getDayMaxDemand.js';
export * as getDayMaxDemandExport from '../../../mtx1/commands/downlink/getDayMaxDemandExport.js';
export * as getDayProfile from '../../../mtx1/commands/downlink/getDayProfile.js';
export * as getDemandCumulative from '../../../mtx1/commands/downlink/getDemandCumulative.js';
export * as getDeviceId from '../../../mtx1/commands/downlink/getDeviceId.js';
export * as getDeviceType from '../../../mtx1/commands/downlink/getDeviceType.js';
export * as getEvents from '../../../mtx1/commands/downlink/getEvents.js';
export * as getEventsCounters from '../../../mtx1/commands/downlink/getEventsCounters.js';
export * as getEventStatus from '../../../mtx1/commands/downlink/getEventStatus.js';
export * as getExtendedCurrentValues from '../../../mtx1/commands/downlink/getExtendedCurrentValues.js';
export * as getGsmParameters from '../../../mtx1/commands/downlink/getGsmParameters.js';
export * as getHalfHourDemand from '../../../mtx1/commands/downlink/getHalfHourDemand.js';
export * as getHalfHourDemandExport from '../../../mtx1/commands/downlink/getHalfHourDemandExport.js';
export * as getHalfHourEnergies from '../../../mtx1/commands/downlink/getHalfHourEnergies.js';
export * as getMagneticFieldThreshold from '../../../mtx1/commands/downlink/getMagneticFieldThreshold.js';
export * as getMeterInfo from '../../../mtx1/commands/downlink/getMeterInfo.js';
export * as getMonthDemand from '../../../mtx1/commands/downlink/getMonthDemand.js';
export * as getMonthDemandExport from '../../../mtx1/commands/downlink/getMonthDemandExport.js';
export * as getMonthMaxDemand from '../../../mtx1/commands/downlink/getMonthMaxDemand.js';
export * as getMonthMaxDemandExport from '../../../mtx1/commands/downlink/getMonthMaxDemandExport.js';
export * as getOperatorParameters from '../../../mtx1/commands/downlink/getOperatorParameters.js';
export * as getOperatorParametersExtended3 from '../../../mtx1/commands/downlink/getOperatorParametersExtended3.js';
export * as getQuality from '../../../mtx1/commands/downlink/getQuality.js';
export * as getRatePlanInfo from '../../../mtx1/commands/downlink/getRatePlanInfo.js';
export * as getSaldo from '../../../mtx1/commands/downlink/getSaldo.js';
export * as getSaldoParameters from '../../../mtx1/commands/downlink/getSaldoParameters.js';
export * as getSeasonProfile from '../../../mtx1/commands/downlink/getSeasonProfile.js';
export * as getSpecialDay from '../../../mtx1/commands/downlink/getSpecialDay.js';
export * as getVersion from '../../../mtx1/commands/downlink/getVersion.js';
export * as prepareRatePlan from '../../../mtx1/commands/downlink/prepareRatePlan.js';
export * as resetPowerMaxDay from '../../../mtx1/commands/downlink/resetPowerMaxDay.js';
export * as resetPowerMaxMonth from '../../../mtx1/commands/downlink/resetPowerMaxMonth.js';
export * as runTariffPlan from '../../../mtx1/commands/downlink/runTariffPlan.js';
export * as setAccessKey from '../../../mtx1/commands/downlink/setAccessKey.js';
export * as setCorrectDateTime from '../../../mtx1/commands/downlink/setCorrectDateTime.js';
export * as setCorrectTime from '../../../mtx1/commands/downlink/setCorrectTime.js';
export * as setDateTime from '../../../mtx1/commands/downlink/setDateTime.js';
export * as setDayProfile from '../../../mtx1/commands/downlink/setDayProfile.js';
export * as setGsmParameters from '../../../mtx1/commands/downlink/setGsmParameters.js';
export * as setOperatorParametersExtended3 from '../../../mtx1/commands/downlink/setOperatorParametersExtended3.js';
export * as setSaldo from '../../../mtx1/commands/downlink/setSaldo.js';
export * as setSaldoParameters from '../../../mtx1/commands/downlink/setSaldoParameters.js';
export * as setSeasonProfile from '../../../mtx1/commands/downlink/setSeasonProfile.js';
export * as setSpecialDay from '../../../mtx1/commands/downlink/setSpecialDay.js';
export * as setSpecialOperation from '../../../mtx1/commands/downlink/setSpecialOperation.js';
export * as turnRelayOff from '../../../mtx1/commands/downlink/turnRelayOff.js';
export * as turnRelayOn from '../../../mtx1/commands/downlink/turnRelayOn.js';


// commands different from MTX1
export * as getCriticalEvent from './getCriticalEvent.js';
export * as getDayDemand from './getDayDemand.js';
export * as getDayDemandExport from './getDayDemandExport.js';
export * as getDemand from './getDemand.js';
export * as getDisplayParam from './getDisplayParam.js';
export * as getEnergy from './getEnergy.js';
export * as getEnergyDayPrevious from './getEnergyDayPrevious.js';
export * as getEnergyExport from './getEnergyExport.js';
export * as getEnergyExportDayPrevious from './getEnergyExportDayPrevious.js';
export * as getHalfHourDemandChannel from './getHalfHourDemandChannel.js';
export * as getHalfHourDemandVare from './getHalfHourDemandVare.js';
export * as getHalfHourDemandVareExport from './getHalfHourDemandVareExport.js';
export * as getHalfHourDemandVari from './getHalfHourDemandVari.js';
export * as getHalfHourDemandVariExport from './getHalfHourDemandVariExport.js';
export * as getOperatorParametersExtended from './getOperatorParametersExtended.js';
export * as getOperatorParametersExtended2 from './getOperatorParametersExtended2.js';
export * as getOperatorParametersExtended4 from './getOperatorParametersExtended4.js';
export * as getPushEvents from './getPushEvents.js';
export * as setDisplayParam from './setDisplayParam.js';
export * as setOperatorParameters from './setOperatorParameters.js';
export * as setOperatorParametersExtended from './setOperatorParametersExtended.js';
export * as setOperatorParametersExtended2 from './setOperatorParametersExtended2.js';
export * as setOperatorParametersExtended4 from './setOperatorParametersExtended4.js';
