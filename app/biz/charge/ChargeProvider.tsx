import React, { RefObject } from 'react';
import { observer } from 'mobx-react';
import {
    BaseComponent,
    BaseComponentProps,
    ChargeStartParam,
    ChargeStartComponent,
    RobotApi,
    triggerManager
} from 'orionos-eve-core';
import { ChargeViewModel } from './ChargeViewModel';
import { ChargeVoice } from './ChargeVoice';
import { ChargeView } from './ChargeView';
import { chargeStore } from './ChargeModel';
import { Intent } from '../../base/constant/Intent';
import { Charging, ReportUtils } from '../../utils/ReportUtils';
import { ChargeTrigger } from './ChargeTrigger';
import { navigationModel } from '../navigation/NavigationModel';
import { NavErrorView } from '../navigation/NavErrorView';

const Display = require('react-native-display').default;

/**
 * ChargeProvider
 */

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface ChargeProps {
}

triggerManager.addTrigger(new ChargeTrigger());

@observer
export class ChargeProvider<Props extends BaseComponentProps> extends BaseComponent<BaseComponentProps, ChargeViewModel, ChargeVoice> {
    public static navigationOptions = {
        header: () => null
    };
    private chargeStartParam: ChargeStartParam;
    private chargeComponentRef: RefObject<ChargeStartComponent> = React.createRef();
    private intent: string;
    private REMOTE_DEFAULT_ID: number = -65534;
    private remoteId: number = this.REMOTE_DEFAULT_ID;

    public constructor(props: any) {
        super(props, false);
        console.log('Charge prop is ' + JSON.stringify(props));
        this.intent = props.navigation.state.params.result.intent;
        this.initAutoChargeType(props);
        let vm = new ChargeViewModel('charge', this.chargeComponentRef);
        vm.initRemoteId(this.remoteId);
        let voice = new ChargeVoice(vm);
        this.setViewModel(vm);
        this.setVoice(voice);
        this.chargeStartParam = new ChargeStartParam(undefined, undefined, undefined);
        this.reportCharging();
        console.log("FromMini","ChargeProvider init");
    }

    public render(): any {
        console.log('Charge retry count is ' + chargeStore.getRetryCount());
        return (
            <>
                {navigationModel.getIsShowError() ?
                    <NavErrorView
                        onConfirm={() => {
                            this.viewModel && this.viewModel.onNavErrorConfirm();
                        }}
                        navErrorInfo={navigationModel.getNavErrorInfo()}
                    />
                    : <ChargeView
                        vm={this.viewModel}
                        chargeStartCom={this.chargeComponentRef}
                        navigation={this.props.navigation}
                    />}

                <Display
                    enable={this.viewModel && chargeStore.isChargeEnable()}>
                    <ChargeStartComponent
                        ref={this.chargeComponentRef}
                        param={this.chargeStartParam}
                        onStatusUpdate={this.viewModel && this.viewModel.onStatusUpdate}
                        onFinish={this.viewModel && this.viewModel.onChargeFinish}/>
                </Display>
            </>
        );
    }

    public componentDidMount(): void {
        super.componentDidMount();
    }

    public componentWillUnmount(): void {
        super.componentWillUnmount();
    }

    private async reportCharging() {
        let level = await RobotApi.getBatteryLevel();
        console.log('Charge level is ' + level);
        if (this.intent == Intent.START_AUTO_CHARGE) {
            ReportUtils.reportCharging(new Charging(1, level));
        } else {
            ReportUtils.reportCharging(new Charging(5, level));
        }
    }

    private initAutoChargeType(props: any) {
        if (this.intent && this.intent === Intent.START_CHARGE_REMOTE) {
            this.remoteId = props.navigation.state.params &&
                props.navigation.state.params.result &&
                props.navigation.state.params.result.id;
        }
    }
}
