/*
 * Copyright (C) 2017 OrionStar Technology Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from 'react';
import { ImageFrame } from 'orionos-eve-core';
import {
    Dimensions,
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    PanResponder,
    ToastAndroid, DeviceEventEmitter, EmitterSubscription
} from 'react-native';
import { observer } from 'mobx-react';
import { BaseVoice, speechApi } from 'orionos-eve-core';
import I18n from '../../source/res/I18n';
import { GuideBackInfo } from '../../base/config/GuideBackInfo';
import { CollideEventConst } from '../definition/EventConst';
import { GoBackViewModel } from './GoBackViewModel';

const Display = require('react-native-display').default;

const { width, height } = Dimensions.get('window');
const imagesLead = [
    require('../../../img/navigation/leading/man_00.png'),
    require('../../../img/navigation/leading/man_01.png'),
    require('../../../img/navigation/leading/man_02.png'),
    require('../../../img/navigation/leading/man_03.png'),
    require('../../../img/navigation/leading/man_04.png'),
    require('../../../img/navigation/leading/man_05.png'),
    require('../../../img/navigation/leading/man_06.png'),
    require('../../../img/navigation/leading/man_07.png'),
    require('../../../img/navigation/leading/man_08.png'),
    require('../../../img/navigation/leading/man_09.png'),
    require('../../../img/navigation/leading/man_10.png'),
    require('../../../img/navigation/leading/man_11.png'),
    require('../../../img/navigation/leading/man_12.png'),
    require('../../../img/navigation/leading/man_13.png'),
    require('../../../img/navigation/leading/man_14.png'),
    require('../../../img/navigation/leading/man_15.png'),
    require('../../../img/navigation/leading/man_16.png'),
    require('../../../img/navigation/leading/man_17.png')
];
const imagesBack = [
    require('../../../img/navigation/back/tobot_00.png'),
    require('../../../img/navigation/back/tobot_01.png'),
    require('../../../img/navigation/back/tobot_02.png'),
    require('../../../img/navigation/back/tobot_03.png'),
    require('../../../img/navigation/back/tobot_04.png'),
    require('../../../img/navigation/back/tobot_05.png'),
    require('../../../img/navigation/back/tobot_06.png'),
    require('../../../img/navigation/back/tobot_07.png'),
    require('../../../img/navigation/back/tobot_08.png'),
    require('../../../img/navigation/back/tobot_09.png'),
    require('../../../img/navigation/back/tobot_10.png'),
    require('../../../img/navigation/back/tobot_11.png'),
    require('../../../img/navigation/back/tobot_12.png'),
    require('../../../img/navigation/back/tobot_13.png'),
    require('../../../img/navigation/back/tobot_14.png'),
    require('../../../img/navigation/back/tobot_15.png'),
    require('../../../img/navigation/back/tobot_16.png'),
    require('../../../img/navigation/back/tobot_17.png'),
    require('../../../img/navigation/back/tobot_18.png'),
    require('../../../img/navigation/back/tobot_19.png'),
    require('../../../img/navigation/back/tobot_20.png'),
    require('../../../img/navigation/back/tobot_21.png'),
    require('../../../img/navigation/back/tobot_22.png'),
    require('../../../img/navigation/back/tobot_23.png'),
    require('../../../img/navigation/back/tobot_24.png'),
    require('../../../img/navigation/back/tobot_25.png'),
    require('../../../img/navigation/back/tobot_26.png'),
    require('../../../img/navigation/back/tobot_27.png'),
    require('../../../img/navigation/back/tobot_28.png'),
    require('../../../img/navigation/back/tobot_29.png'),
    require('../../../img/navigation/back/tobot_30.png'),
    require('../../../img/navigation/back/tobot_31.png'),
    require('../../../img/navigation/back/tobot_31.png'),
    require('../../../img/navigation/back/tobot_32.png'),
    require('../../../img/navigation/back/tobot_33.png'),
    require('../../../img/navigation/back/tobot_34.png'),
    require('../../../img/navigation/back/tobot_35.png'),
    require('../../../img/navigation/back/tobot_36.png'),
    require('../../../img/navigation/back/tobot_37.png'),
    require('../../../img/navigation/back/tobot_38.png'),
    require('../../../img/navigation/back/tobot_39.png'),
    require('../../../img/navigation/back/tobot_40.png'),
    require('../../../img/navigation/back/tobot_41.png'),
    require('../../../img/navigation/back/tobot_42.png'),
    require('../../../img/navigation/back/tobot_43.png'),
    require('../../../img/navigation/back/tobot_44.png'),
    require('../../../img/navigation/back/tobot_45.png'),
    require('../../../img/navigation/back/tobot_46.png'),
    require('../../../img/navigation/back/tobot_47.png'),
    require('../../../img/navigation/back/tobot_48.png'),
    require('../../../img/navigation/back/tobot_49.png')    
];

const styles = StyleSheet.create({
    confirm: {
        fontSize: 11,
        color: 'white',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    navigationRrminderText: {
        fontSize: 17,
        color: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20
    },
    walkArrow: {
        width: 16,
        height: 10,
        marginRight: 8
    },
    walkPoint: {
        width: 19,
        height: 22
    },
    name: {
        fontSize: 19,
        color: '#FFFFFF',
        marginLeft: 6
    },
    styleView: {
        width: width * 0.8,
        height: height * 0.6
    },
    imgBack: {
        width: '100%',
        height: '100%',
        alignItems: 'center'
    },
    imgLeadGif: {
        height: '100%',
        resizeMode: 'contain'
    },
    imgBackGif: {
        height: 78,
        marginTop: 63,
        resizeMode: 'contain'
    },
    imgLeadCloud: {
        width: 96,
        height: 51,
        resizeMode: 'contain'
    },
    imgBackCloud: {
        width: 96,
        height: 51,
        flexDirection: 'row',
        justifyContent: 'center',
        resizeMode: 'contain'
    },
    distance1: {
        fontSize: 21,
        color: '#FFFFFF',
        marginTop: 15
    },
    distance2: {
        fontSize: 10.6,
        color: '#FFFFFF',
        marginTop: 25,
        paddingRight:5
    },
    styleButton: {
        width: 183,
        height: 31,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        borderRadius: 23,
        backgroundColor: '#55C3FB',
        marginTop: 15
    },
    imgBtnQuit: {
        width: 183,
        height: 31,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        borderRadius: 23
    },
    imgButtonPress: {
        width: 17,
        height: 17,
        justifyContent: 'center',
        alignItems: 'center'
    }
});

interface NavigationViewProps {
    viewModel: GoBackViewModel | undefined;
    showBackBtn?: boolean;
}

@observer
export class NavigationView extends React.Component<NavigationViewProps> {
    private viewModel: GoBackViewModel | undefined;
    private showBackBtn?: boolean;
    private previousShow: boolean;
    private collideStartListener?: EmitterSubscription;
    private collideResumeListener?: EmitterSubscription;

    public constructor(props: any) {
        super(props);
        this.viewModel = props.viewModel;
        this.showBackBtn = props.showBackBtn ? props.showBackBtn : false;
        this.previousShow = global.recognition && global.recognition.isShow();
        global.recognition && global.recognition.setShow(false);
        this.createTouch();

        this.collideStartListener = DeviceEventEmitter.addListener(CollideEventConst.EVENT_COLLIDE_START, (events) => {
            //触发碰撞
            this.viewModel && this.viewModel.setNavigation(false);
        });
        this.collideResumeListener = DeviceEventEmitter.addListener(CollideEventConst.EVENT_COLLIDE_RESUME, (events) => {
            //碰撞解除
            this.viewModel && this.viewModel.setNavigation(true);
        });
    }

    public componentWillUnmount(): void {
        global.recognition && global.recognition.setShow(this.previousShow);

        this.collideStartListener?.remove();
        this.collideResumeListener?.remove();
    }

    public render(): any {
        let state = this.viewModel.getState();
        console.log('NavigationView', 'state -> ' + JSON.stringify(state));
        return (
            <View style={{
                height: '100%',
                width: '100%',
            }}
                {...this._panResponder.panHandlers}>
                <ImageBackground
                    source={require('../../../img/guide_bg_img.png')}
                    style={styles.imgBack}
                >
                    <View
                        style={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexDirection: 'row',
                            marginTop: 20,
                            marginRight: 40,
                            marginLeft: 40
                        }}
                    >
                        <Image
                            source={require('../../../img/lead_walk_arrow.png')}
                            style={styles.walkArrow}
                        />
                        <Image
                            source={require('../../../img/lead_walk_point.png')}
                            style={styles.walkPoint}
                        />
                        <Text numberOfLines={1} style={styles.name}>{state.destination}</Text>
                    </View>
                    {/*<View style={{width: '100%', height: 147, marginTop: 125}}>*/}
                    <Display
                        enable={state.status !== 1}
                        style={{ width: '100%', height: 142, marginTop: 15 }}
                    >
                        <View
                            style={{
                                height: '100%',
                                width: '100%',
                                alignItems: 'center'
                            }}
                        >
                            <ImageFrame
                                images={imagesLead}
                                style={{ width: 165, height: 142 }}
                            />
                        </View>

                        <View
                            style={{
                                position: 'absolute',
                                height: 51,
                                marginLeft: 253,
                                marginTop: 5
                            }}
                        >
                            <ImageBackground
                                style={styles.imgBackCloud}
                                source={require('../../../img/guide_cloud_img.png')}
                            >
                                <Display
                                    style={styles.imgBackCloud}
                                    enable={state.distance >= 0}
                                >
                                    <Text style={styles.distance1}>
                                        {state.distance}
                                    </Text>
                                    <Text style={styles.distance2}> {I18n.t('meter')}</Text>
                                </Display>
                            </ImageBackground>
                        </View>
                    </Display>
                    <Display
                        enable={state.status === 1}
                        style={{
                            width: '100%',
                            height: 142,
                            marginTop: 15,
                            alignItems: 'center'
                        }}
                    >
                        <ImageFrame
                            images={imagesBack}
                            startFrameIndex={0}
                            style={{
                                width: 105.7,
                                height: 78,
                                resizeMode: 'contain',
                                marginTop: 60
                            }}
                        />
                        <View style={{ position: 'absolute', marginLeft: 113, marginTop: 5 }}>
                            <ImageBackground
                                style={styles.imgBackCloud}
                                source={require('../../../img/guide_cloud_img.png')}
                            >
                                <Display
                                    style={styles.imgBackCloud}
                                    enable={state.distance >= 0}
                                >
                                    <Text style={styles.distance1}>
                                        {state.distance}
                                    </Text>
                                    <Text style={styles.distance2}>{I18n.t('meter')} </Text>
                                </Display>
                            </ImageBackground>
                        </View>
                    </Display>
                    {/*</View>*/}
                    <Display enable={false}>
                        <Text style={styles.navigationRrminderText}> {I18n.t('sayQuit')} </Text>
                    </Display>
                    <Display enable={this.showBackBtn}>
                        <TouchableOpacity
                            style={styles.styleButton}
                            activeOpacity={1}
                            onPress={(): void => this.onPress()}
                        >
                            <ImageBackground style={styles.imgBtnQuit}
                                        resizeMode={'stretch'}
                                        source={require('../../../img/img_btn_bg.png')}>
                                <Image
                                    source={require('../../../img/leadtheway_pressed.png')}
                                    style={styles.imgButtonPress}
                                />
                                <Text style={styles.confirm}> {I18n.t('clickQuit')} </Text>
                            </ImageBackground>
                        </TouchableOpacity>
                    </Display>
                </ImageBackground>
            </View>
        );
    }

    private _panResponder: any;

    private createTouch() {
        let isTouch = this.showBackBtn;
        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => !isTouch,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => !isTouch,
            onMoveShouldSetPanResponder: (evt, gestureState) => !isTouch,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => !isTouch,

            onPanResponderGrant: (evt, gestureState) => {
                // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
                // gestureState.{x,y} 现在会被设置为0
            },
            onPanResponderMove: (evt, gestureState) => {
                // 最近一次的移动距离为gestureState.move{X,Y}
                // 从成为响应者开始时的累计手势移动距离为gestureState.d{x,y}
            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
                this.showTips();
                // 一般来说这意味着一个手势操作已经成功完成。
            },
            onPanResponderTerminate: (evt, gestureState) => {
                // 另一个组件已经成为了新的响应者，所以当前手势将被取消。
            },
            onShouldBlockNativeResponder: (evt, gestureState) => {
                // 返回一个布尔值，决定当前组件是否应该阻止原生组件成为JS响应者
                // 默认返回true。目前暂时只支持android。
                return true;
            },
        });
    }

    private showTips() {
        if (GuideBackInfo.getGuideBackPlace()) {
            let supportGoBack = GuideBackInfo.isSupportGoBack();
            if (!supportGoBack) {
                let textTips = I18n.t('goBackTipsPrefix') + GuideBackInfo.getGuideBackPlace() + I18n.t('goBackTipsSuffix');
                speechApi.playText(-1, textTips)
                ToastAndroid.showWithGravity(textTips, ToastAndroid.LONG, ToastAndroid.CENTER);
                return false;
            }
        }
    }
    private onPress(): void {
        this.viewModel.onExit();
    }
}
