import { RefObject } from 'react';
import {
    BaseViewModel,
    ComponentResultConst,
    ComponentEvent,
    speechApi,
    ComponentErrorConst,
    ChargeStartComponent,
    ComponentStatusConst,
    RobotApi,
    Broadcast,
    CommandListener,
    DanceOperation,
    Reports,
    LIGHT_EFFECT_TYPE,
    RobotSettingApi
} from 'orionos-eve-core';
import { ChargeEvent } from './ChargeEvent';
import { chargeStore } from './ChargeModel';
import { RechargePoint, RechargeResult, ReportUtils } from '../../utils/ReportUtils';
import { RobotInfo } from '../../base/config/RobotInfo';
import I18n from '../../source/res/I18n';
import { navigationModel } from '../navigation/NavigationModel';
import { NavErrorInfo } from '../navigation/NavErrorView';

export class ChargeViewModel extends BaseViewModel {
    private readonly CHARGE_RETRY_COUNT = 10;
    private chargeStartCom: RefObject<ChargeStartComponent>;

    private readonly CHARGING_SUCCESS = 30000;
    private readonly CHARGING_FAIL = -30200;
    private readonly CHARGING_FAIL_NO_SIGNAL = -30201;
    private chargingState: number = this.CHARGING_SUCCESS;

    private readonly GO_CHARGING_POINT_SUCCESS = 30000;
    private readonly NOT_ESTIMATE = -30100;
    private readonly NAVIGATION_FAIL = -30101;
    private readonly LARGE_MAP_NAV_TIMEOUT = -30102;
    private readonly PARSE_LOCATION_FAIL = -30103;
    private readonly NOT_MOVE_20S = -30104;
    private readonly NAV_OUT_MAP = -30105;
    private readonly NAV_GLOBAL_PATH_FAILED = -30106;
    private readonly NAV_INTERCEPT = -30107;
    private chargeFail: number = this.GO_CHARGING_POINT_SUCCESS;

    private readonly REPORT_MSG_SUCCESS: string = 'charge_success';
    private readonly REPORT_MSG_FAIL: string = 'charge_fail';
    private readonly REPORT_MSG_NO_PILE: string = 'no_charge_pile';
    private readonly ROBOT_SETTINGS_CHARGING_TYPE: string = 'robot_settings_charging_type';
    private readonly ROBOT_SETTINGS_CHARGING_WIRE: string = 'charging_wire';

    private mHasReachChargePoint: boolean;
    private actionListener: CommandListener;
    private chargeTimeout: any;
    private finishTimeout: any;
    private failedTimeout: any;
    private REMOTE_DEFAULT_ID: number = -65534;
    private remoteId: number = this.REMOTE_DEFAULT_ID;

    public constructor(channel: string, chargeStartCom: RefObject<ChargeStartComponent>) {
        super('charge');
        this.chargeStartCom = chargeStartCom;
        this.mHasReachChargePoint = false;
        this.actionListener = new CommandListener();
        this.actionListener.addListener(CommandListener.EVENT_RESULT,
            (result: number, message: string) => {
                console.log('Charge go forward');
                chargeStore.setIsChargeEnable(false);
                chargeStore.setIsChargeEnable(true);
            });
        RobotSettingApi.getRobotString(this.ROBOT_SETTINGS_CHARGING_TYPE)
            .then((result: string): void => {
                console.log('charge type:', result);
                chargeStore.setIsChargingWire(this.ROBOT_SETTINGS_CHARGING_WIRE === result);
            })
            .catch((e: any): void => {
                console.log('type err:', e);
                chargeStore.setIsChargingWire(false);
            });
    }

    public initRemoteId(remoteId: any) {
        if (typeof (this.remoteId) === 'number') {
            this.remoteId = remoteId;
        } else {
            this.remoteId = this.REMOTE_DEFAULT_ID;
        }
    }

    public onStart = (): void => {
        this.emojiPlayerStore.setShow(false);
        speechApi.playText(-1, I18n.t('aboutToCharge'));
        this.chargeTimeout && clearTimeout(this.chargeTimeout);
        this.chargeTimeout = setTimeout(() => {
            console.log('Charge loop, has reach Charge point ' + this.mHasReachChargePoint);
            if (!this.mHasReachChargePoint) {
                speechApi.playText(-1, I18n.t('aboutToCharge'));
            }
        }, 10000);
        this.resetModel();
    };

    public onStop = (): void => {
        this.emojiPlayerStore.setShow(true);
        if (this.chargeTimeout) {
            clearTimeout(this.chargeTimeout);
        }
        this.finishTimeout && clearTimeout(this.finishTimeout);
        this.failedTimeout && clearTimeout(this.failedTimeout);
        if (!this.mHasReachChargePoint) {
            ReportUtils.reportChargePoint(new RechargePoint(this.NAV_INTERCEPT));
        }
        if (RobotInfo.isCharging) {
            this.chargingState = this.CHARGING_SUCCESS;
            this.chargeFail = this.GO_CHARGING_POINT_SUCCESS;
            this.sendWebFontChargeResult(true, this.REPORT_MSG_SUCCESS);
        } else {
            this.sendWebFontChargeResult(false, this.REPORT_MSG_FAIL);
        }
        ReportUtils.reportChargeResult(new RechargeResult(this.chargingState, chargeStore.getRetryCount()));
        ReportUtils.reportChargePoint(new RechargePoint(this.chargeFail));
        this.resetModel();
    };

    public onNavErrorConfirm() {
        this._uiTrigger(ChargeEvent.return, {});
    }

    public onStatusUpdate = (event?: ComponentEvent): boolean => {
        console.log('Charge ViewModel onStatusUpdate', event);
        if (event) {
            this.biCheck(event.status);
            switch (event.status) {
                case ComponentStatusConst.STATUS_OBSTACLES_AVOID:
                    speechApi.playText(-1, chargeStore.getRandomVoice());
                    break;
                case ComponentStatusConst.STATUS_NAVIGATION_AVOID_START:
                    speechApi.playText(-1, I18n.t('excuseMeTips4'));
                    break;
                case ComponentStatusConst.STATUS_CHARGE_START_IN_PLACE:
                    console.log('Charge already in place, charge success');
                    this.mHasReachChargePoint = true;
                    if (chargeStore.isChargingWire()) {
                        chargeStore.setChargeStep(1);
                    }
                    break;
                case ComponentStatusConst.STATUS_START_NAVIGATION:
                    DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_NAVI_BREATH);
                    break;
                default:
                    break;
            }
        }
        return false;
    };

    public onChargeFinish = (event?: ComponentEvent): boolean => {
        console.log('Charge on Finish, result is ' + event);
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        if (event && event.status) {
            this.biCheck(event.status);
            switch (event.status) {
                case ComponentResultConst.RESULT_SUCCESS:
                    console.log('Charge success');
                    this.success();
                    break;
                case ComponentErrorConst.ERROR_NOT_ESTIMATE:
                    speechApi.playText(-1, I18n.t('pleaseLocate'));
                    this.finishTimeout && clearTimeout(this.finishTimeout);
                    this.finishTimeout = setTimeout(() => {
                        Broadcast.sendBroadcast('action_reposition',
                            { repositionVision: true });
                    }, 2000);
                    this.sendWebFontChargeResult(false, this.REPORT_MSG_FAIL);
                    this.failed(event.status);
                    break;
                case ComponentErrorConst.ERROR_GET_CHARGE_POSE_FAILED:
                    speechApi.playText(-1, I18n.t('resetChargingStation'));
                    this.sendWebFontChargeResult(false, this.REPORT_MSG_NO_PILE);
                    this.failed(event.status);
                    break;
                case ComponentErrorConst.ERROR_NAVIGATION_OUT_MAP:
                    speechApi.playText(-1, I18n.t('targetPointUnreachable1'));
                    this.failed(event.status);
                    break;
                case ComponentErrorConst.ERROR_NAVIGATION_GLOBAL_PATH_FAILED:
                    speechApi.playText(-1, I18n.t('targetPointUnreachable2'));
                    this.failed(event.status);
                    break;
                case ComponentErrorConst.ERROR_CHARGE_POINT_CAN_NOT_ARRIVE:
                case ComponentErrorConst.ERROR_CHARGE_START_NAVI_TIMEOUT:
                case ComponentErrorConst.ERROR_CHARGE_START_PARSE_IN_LOCATION:
                case ComponentErrorConst.ERROR_CHARGE_START_NOT_MOVE:
                    console.log('Charge fail. retry Without Forward...');
                    this.retryChargeWithoutForward();
                    break;
                case ComponentErrorConst.ERROR_CHARGE_START_PSB_FAIL:
                case ComponentErrorConst.ERROR_CHARGE_START_PBS_NO_SIGNAL:
                case ComponentErrorConst.ERROR_VISION_CHARGE_START_FAIL:
                    console.log('Charge fail. retry...');
                    this.retryCharge();
                    break;
                case ComponentErrorConst.ERROR_MULTI_ROBOT_WAITING_TIMEOUT:
                    this.handleMultipleRobotError(event.data, event.status);
                    break;
                case -32650006:
                    console.log('multi robot error');
                    this.handleMultipleRobotError(event.data);
                    break;
                default:
                    console.log('Charge error');
                    this.failed(event.status);
                    break;
            }
        }
        return true;
    };

    private handleMultipleRobotError = (errorMsg?: any, errorCode?: number) => {
        let navErrorInfo: NavErrorInfo;
        let errorData = JSON.parse(errorMsg);
        if (errorData.code) {
            errorCode = errorData.code;
        }

        switch (errorCode) {
            case NavErrorInfo.MULTI_ROBOT_CONFIG_FAIL:
                navErrorInfo = new NavErrorInfo(errorCode.toString(),
                    I18n.t('navErrorTitleMultiRobotError'),
                    I18n.t('multiRobotLoraConfigFail'));
                break;
            case NavErrorInfo.MULTI_ROBOT_MAP_NOT_MATCH:
                navErrorInfo = new NavErrorInfo(errorCode.toString(),
                    I18n.t('navErrorTitleMultiRobotError'),
                    I18n.t('multiRobotMapNotMatch'));
                break;
            case NavErrorInfo.MULTI_ROBOT_LORA_DISCONNECT:
                navErrorInfo = new NavErrorInfo(errorCode.toString(),
                    I18n.t('navErrorTitleMultiRobotError'),
                    I18n.t('multiRobotLoraDisconnect'));
                break;
            case NavErrorInfo.MULTI_ROBOT_VERSION_NOT_MATCH:
                navErrorInfo = new NavErrorInfo(errorCode.toString(),
                    I18n.t('navErrorTitleMultiRobotError'),
                    I18n.t('multiRobotVersionNotMatch'));
                break;
            case ComponentErrorConst.ERROR_MULTI_ROBOT_WAITING_TIMEOUT:
                navErrorInfo = new NavErrorInfo(errorCode.toString(),
                    I18n.t('navErrorTitleWaitTimeout'),
                    I18n.t('navErrorSubTitleWaitTimeout'));
                break;
            default:
                navErrorInfo = new NavErrorInfo('',
                    I18n.t('navErrorTitleMultiRobotError'));
                break;
        }

        navigationModel.setNavErrorInfo(navErrorInfo);
        navigationModel.setIsShowError(true);
    };

    public success = (): void => {
        console.log('auto Charge success...');
        this.sendWebFontChargeResult(true, this.REPORT_MSG_SUCCESS);
        this._uiTrigger(ChargeEvent.return, {});
    };

    public failed = (status: any): void => {
        console.log('auto Charge failed...');
        switch (status) {
            case ComponentErrorConst.ERROR_NOT_ESTIMATE:
            case ComponentErrorConst.ERROR_GET_CHARGE_POSE_FAILED:
                this.chargeFail = this.NOT_ESTIMATE;
                break;
            default:
                break;
        }
        this.failedTimeout && clearTimeout(this.failedTimeout);
        this.failedTimeout = setTimeout((): void => {
            this._uiTrigger(ChargeEvent.return, {});
        }, 5000);
    };

    private resetModel() {
        chargeStore.setRetryCount(0);
        chargeStore.setChargeStep(0);
    }

    private retryCharge() {
        chargeStore.IncrementRetryCount();
        if (chargeStore.getRetryCount() <= this.CHARGE_RETRY_COUNT) {
            speechApi.playText(-1, I18n.t('automaticChargingFailedRetry'));
            console.log('Charge restart');
            RobotApi.goForward(this.actionListener.getId(), 0.2, 0.1);

        } else {
            speechApi.playText(-1, I18n.t('notFindChargeStation'));
            this.sendWebFontChargeResult(false, this.REPORT_MSG_FAIL);
            chargeStore.setChargeStep(2);
        }
    }

    private retryChargeWithoutForward() {
        chargeStore.IncrementRetryCount();
        if (chargeStore.getRetryCount() <= this.CHARGE_RETRY_COUNT) {
            speechApi.playText(-1, I18n.t('automaticChargingFailedRetry'));
            console.log('Charge restart without forward');
            chargeStore.setIsChargeEnable(false);
            chargeStore.setIsChargeEnable(true);

        } else {
            speechApi.playText(-1, I18n.t('notFindChargeStation'));
            this.sendWebFontChargeResult(false, this.REPORT_MSG_FAIL);
            chargeStore.setChargeStep(2);
        }
    }

    private biCheck(status: any) {
        switch (status) {
            case ComponentErrorConst.ERROR_CHARGE_START_PSB_FAIL:
                this.chargingState = this.CHARGING_FAIL;
                break;
            case ComponentErrorConst.ERROR_CHARGE_START_PBS_NO_SIGNAL:
                this.chargingState = this.CHARGING_FAIL_NO_SIGNAL;
                break;
            case ComponentStatusConst.STATUS_CHARGE_START_IN_PLACE:
                this.chargeFail = this.GO_CHARGING_POINT_SUCCESS;
                break;
            case ComponentErrorConst.ERROR_NAVIGATION_OUT_MAP:
                this.chargeFail = this.NAV_OUT_MAP;
                break;
            case ComponentErrorConst.ERROR_NAVIGATION_GLOBAL_PATH_FAILED:
                this.chargeFail = this.NAV_GLOBAL_PATH_FAILED;
                break;
            case ComponentErrorConst.ERROR_CHARGE_POINT_CAN_NOT_ARRIVE:
                this.chargeFail = this.NAVIGATION_FAIL;
                break;
            case ComponentErrorConst.ERROR_CHARGE_START_NAVI_TIMEOUT:
                this.chargeFail = this.LARGE_MAP_NAV_TIMEOUT;
                break;
            case ComponentErrorConst.ERROR_CHARGE_START_PARSE_IN_LOCATION:
                this.chargeFail = this.PARSE_LOCATION_FAIL;
                break;
            case ComponentErrorConst.ERROR_CHARGE_START_NOT_MOVE:
                this.chargeFail = this.NOT_MOVE_20S;
                break;
            default:
                break;
        }
    }

    private sendWebFontChargeResult(isAutoChargeSuccess: boolean, msg: string): void {
        if (__DEV__) {
            console.log('ChargeViewModel', 'debug status report:', isAutoChargeSuccess, this.remoteId, msg);
            return;
        }
        if (msg == null) {
            msg = '';
        }
        console.log('ChargeViewModel', 'sendWebFontChargeResult: ' + isAutoChargeSuccess, this.remoteId, msg);
        var reportJSON = {
            'reqId': this.remoteId,
            'type': 'goCharging',
            'result': isAutoChargeSuccess ? 0 : 1,
            'errmsg': msg
        };
        RobotApi.sendStatusReport('status_process_state', JSON.stringify(reportJSON));

        var reportWarnning = {
            event: 'status_warning_report',
            data: isAutoChargeSuccess ? 'auto_charging_succ' : 'auto_charging_failure'
        };
        console.log('report warnning : ' + JSON.stringify(reportWarnning));
        Reports.reportEWMsg(reportWarnning);
    }

}
