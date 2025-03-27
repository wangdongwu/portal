import React, { Component, ReactChild } from 'react';
import {
    DeviceEventEmitter,
    EmitterSubscription,
    Image,
    Modal,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import {
    SystemInfo
} from 'orionos-eve-core';
import I18n from '../../source/res/I18n';
import { FeatureConfig } from '../../base/config/FeatureConfig';

interface PrivacyButtonProps {
    buttonStyle?: any;
}

interface PrivacyButtonState {
    isShowButton: boolean;
    secondNum: number;
}


export const CLOSE_PRIVACY_BUTTON = 'close_privacy_button';

export class PrivacyButton extends Component<PrivacyButtonProps, PrivacyButtonState> {
    private TAG: string = 'PrivacyButton';

    private countInterval: any;
    private listener?: EmitterSubscription;

    private PRIVACY_TITLE_TEXT = I18n.t('privacyProtocol');
    private QR_CODE_TEXT = I18n.t('viewPrivacyProtocol');
    private CLOSE_LEFT_TEXT = I18n.t('close');
    private ROBOT_VERSION_TITLE = I18n.t('robotVersion');
    private CLOSE_RIGHT_TEXT = I18n.t('rightBracket');
    private VERSION_MODULE_APP_VALUE: string;
    private VERSION_ROBOT_OS_VALUE: string;
    private VERSION_ROBOT_OPK_VERSION: any = '';

    public constructor(props: PrivacyButtonProps) {
        super(props);
        this.state = {
            isShowButton: false,
            secondNum: 10
        };

        this.VERSION_MODULE_APP_VALUE = FeatureConfig.getVersionModuleApp();
        this.VERSION_ROBOT_OS_VALUE = FeatureConfig.getOriginStarOSVersion();

        if (SystemInfo.getVersionByOPK()) {
            this.VERSION_ROBOT_OPK_VERSION = SystemInfo.getVersionByOPK();
        }
        console.log(this.TAG, 'VERSION module app ', this.VERSION_MODULE_APP_VALUE,
            ' os ', this.VERSION_ROBOT_OS_VALUE,
            'opk version ', this.VERSION_ROBOT_OPK_VERSION);
    }

    public componentDidMount(): void {
        this.listener = DeviceEventEmitter.addListener(CLOSE_PRIVACY_BUTTON, () => {
            if (this.state.isShowButton) {
                this.setState({
                    isShowButton: false
                });
            }
        });
    }

    public componentWillUnmount(): void {
        this.resetSecondNum();
        if (this.listener) {
            this.listener.remove();
        }
        this.countInterval && clearInterval(this.countInterval);
    }

    private resetSecondNum = (): void => {
        clearInterval(this.countInterval);
        this.setState({
            secondNum: 10
        });
    };

    public render(): ReactChild {
        return (
            <View style={{ width: '100%', height: '100%' }}>
                <Modal
                    visible={this.state.isShowButton}
                    transparent={true}
                    animationType={'fade'}
                    onShow={() => {
                        console.log('Privacy dialog show');
                        this.countInterval && clearInterval(this.countInterval);
                        this.countInterval = setInterval(() => {
                            this.setState({
                                secondNum: this.state.secondNum - 1
                            }, () => {
                                if (this.state.secondNum == 0) {
                                    this.resetSecondNum();
                                    this.setState({
                                        isShowButton: false
                                    });
                                }
                            });
                        }, 1 * 1000);
                    }}
                >
                    <TouchableWithoutFeedback
                        onPress={() => {
                            this.setState({
                                isShowButton: false
                            });
                            this.resetSecondNum();
                        }}
                    >
                        <View
                            style={{
                                justifyContent: 'center',
                                alignItems: 'center',
                                width: '100%',
                                height: '100%'
                            }}
                        >
                            <TouchableWithoutFeedback>
                                <View
                                    style={{
                                        width: 257.14,
                                        height: 237.71,
                                        backgroundColor: 'white',
                                        borderRadius: 8.86,
                                        alignItems: 'center',
                                        marginBottom: 6
                                    }}
                                >
                                    <Text
                                        style={{ color: '#4A4A4A', marginTop: 13.43, fontSize: 14 }}
                                    >{this.PRIVACY_TITLE_TEXT}</Text>
                                    <Image
                                        style={{
                                            width: 106.85,
                                            height: 106.85,
                                            marginTop: 6.29
                                        }}
                                        source={require('../../../img/home/pop_privacy.png')}
                                    >
                                    </Image>
                                    <Text
                                        style={{ marginTop: 6.57, color: '#9B9B9B', fontSize: 10.28 }}
                                    >{this.QR_CODE_TEXT}</Text>
                                    <Text
                                        style={{ marginTop: 8, color: '#ABABAB', fontSize: 9.14 }}
                                    >{this.ROBOT_VERSION_TITLE + this.VERSION_ROBOT_OS_VALUE
                                    + ', ' + this.VERSION_MODULE_APP_VALUE
                                    + ', ' + this.VERSION_ROBOT_OPK_VERSION}</Text>
                                    <View style={{
                                        backgroundColor: '#E1E7EA',
                                        width: '100%',
                                        height: 0.29,
                                        marginTop: 13.28
                                    }}/>
                                    <TouchableOpacity
                                        activeOpacity={0.5}
                                        onPress={() => {
                                            this.setState({
                                                isShowButton: false
                                            });
                                            this.resetSecondNum();
                                        }}
                                    >
                                        <View
                                            style={{
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginTop: 11.28,
                                                width: 1200 / 3.5
                                            }}
                                        >
                                            <Text style={{ color: '#55C3FB', fontSize: 12 }}>
                                                {this.CLOSE_LEFT_TEXT + this.state.secondNum + this.CLOSE_RIGHT_TEXT}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>

                                </View>
                            </TouchableWithoutFeedback>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>

                <TouchableWithoutFeedback
                    onPress={() => {
                        this.setState({
                            isShowButton: true
                        });
                    }}
                >
                    <Image
                        style={[{
                            width: 100 / 3.5,
                            height: 92 / 3.5,
                            position: 'absolute',
                            left: 0
                        }, this.props.buttonStyle]}
                        source={require('../../../img/home/home_privacy.png')}/>
                </TouchableWithoutFeedback>
            </View>
        );
    }

}
