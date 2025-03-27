import { action, observable } from 'mobx';
import I18n from '../../source/res/I18n';

export class ChargeModel {
    private TAG = 'ChargeModel';
    @observable private state = {
        retryCount: 0,
        chargeType: 0,
        isChargeEnable: true,
        isChargingWire: false
    };


    private voiceString = new Set(
        I18n.t('blockWayTips'));

    @action
    public setRetryCount(retryCount: number): void {
        this.state.retryCount = retryCount;
    }

    @action
    public IncrementRetryCount(): void {
        ++this.state.retryCount;
    }

    public getRetryCount(): number {
        console.log(this.TAG + 'get retry count ' + this.state.retryCount);
        return this.state.retryCount;
    }

    @action
    public setChargeStep(chargeType: number): void {
        this.state.chargeType = chargeType;
        console.log(this.TAG + 'set chargeType: ' + chargeType);
    }

    public getChargeStep(): number {
        console.log(this.TAG + 'get chargeType:' + this.state.chargeType);
        return this.state.chargeType;
    }

    @action
    public setIsChargeEnable(isChargeEnable: boolean): void {
        this.state.isChargeEnable = isChargeEnable;
        console.log(this.TAG + 'set Is sChargeEnable ' + isChargeEnable);
    }

    public isChargeEnable(): boolean {
        console.log(this.TAG + 'get isChargeEnable ' + this.state.isChargeEnable);
        return this.state.isChargeEnable;
    }

    public getRandomVoice(): string {
        let items = Array.from(this.voiceString);
        return items[Math.floor(Math.random() * items.length)];
    }

    @action
    public setIsChargingWire(isChargingWire: boolean): void {
        this.state.isChargingWire = isChargingWire;
        console.log(this.TAG + 'set chargingWire ' + isChargingWire);
    }

    public isChargingWire(): boolean {
        console.log(this.TAG + 'get chargingWire ' + this.state.isChargingWire);
        return this.state.isChargingWire;
    }
}

export const chargeStore = new ChargeModel();
