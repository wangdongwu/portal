import React, { Component, ReactNode } from 'react';
import {DeviceEventEmitter, Text, ToastAndroid, View} from 'react-native';
import { observer } from 'mobx-react';
import { HomeProvider } from './HomeProvider';
import { HomeViewModel } from './HomeViewModel';
import { homeStore } from '../../model/HomeModel';
import { PrivacyButton } from './PrivacyButton';
import { ReportUtils } from '../../utils/ReportUtils';
import I18nView from '../../source/view/I18nView';
import { LanguageButton } from './chooseLanguageButton';
import { WakeKnowPeopleToast } from './WakeKnowPeopleToast';
import { QRCodeView } from "../control/QRCodeView";
import { MsgBoxButton } from './MsgBoxButton';
import {RegisterUtils} from "../../utils/RegisterUtils";
import { FacePrivacyChoose } from "./facePrivacy/FacePrivacyChoose";
import { MainScreen } from '../../main/MainScreen';

interface HomeProps {
    navigation: any;
}

const TAG = 'HomeScreen';
@observer
export class HomeScreen extends Component<HomeProps> {
    private homeAction?: HomeViewModel;
    private gestureHandlers: any;

    public constructor(props: HomeProps) {
        super(props);
        console.log(TAG, "HomeScreen init" , "自定义Portal生效");
    }

    public setActions = (homeAction: HomeViewModel): void => {
        this.homeAction = homeAction;
    };

    private forwardChatData = (): void => {
        console.log(TAG, 'forwardChatData');
        let param = this.props.navigation.state.params;
        if (param && param.result && param.result.type === 'dance') {
            DeviceEventEmitter.emit('dance_chat', param.result);
        }
    };

    public componentDidMount(): void {
        ReportUtils.reportQueryPos(1);
    }

    public componentWillMount(): void {
        console.log(TAG, 'componentWillMount');
        this.gestureHandlers = {
            onMoveShouldSetResponderCapture: (evt: any): void => {
                this.setTouched();
            },
            onStartShouldSetResponderCapture: (evt: any): void => {
                this.setTouched();
            },
            onStartShouldSetResponder: (evt: any): boolean => {
                this.setTouched();
                return false;
            },
            onMoveShouldSetResponder: (evt: any): boolean => {
                this.setTouched();
                return false;
            }
        };
    }

    public render(): React.ReactChild | null {
        return (
            <>
                <HomeProvider
                    {...this.props}
                    setActions={this.setActions}
                />
                {/* {homeStore.isShowView() ? this.renderView() : null} */}
                <MainScreen />
            </>
        );
    }

    public setTouched = (): void => {
        if (this.homeAction) {
            this.homeAction.setTouched();
        }
    };

    public renderView(): ReactNode {
        let templateInfo = homeStore.getTemplateInfo();
        let view = null;
        const {lang_list,is_open} = homeStore.getLangConfig();
        console.log("homeStore.getLangConfig=====",lang_list,is_open)
        if (!templateInfo) {
            view = I18nView.t('list');
        } else {
            view = I18nView.t(templateInfo.templateCode.toLowerCase());
        }

        // view = I18nView.t('simple');

        let element = React.createElement(view, {
            homeAction: this.homeAction,
            onLoad: this.forwardChatData
        });
        console.log(TAG, ' templateInfo:' + JSON.stringify(templateInfo));
        if (!templateInfo){
            ToastAndroid.show("获取首页数据失败，请检查后台配置以及网络环境", 2000)
        }
        return (
            <View
                collapsable={false}
                style={{
                    width: '100%',
                    height: '100%'
                }}
                {...this.gestureHandlers}

            >
                {element}
                {I18nView.isMatchLocate('zh') ? <PrivacyButton/> : null}
                {homeStore.getControlModalShow() ? (
                    <QRCodeView/>
                    ) :null}
                {/* 2.2版本屏蔽语言选择框    */}
                {is_open && lang_list.length >= 2
                    ? (<LanguageButton homeAction={this.homeAction} />)
                    : null
                }
                {homeStore.isShowWakeKnowPeopleToast() ? (
                    <WakeKnowPeopleToast/>
                ) : null}

                {RegisterUtils.getInstance().getFacePrivacyChoose() ? (<FacePrivacyChoose/>) : null}
            </View>
        );
    };
}
