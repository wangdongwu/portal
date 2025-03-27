import React from 'react';
import { observer } from 'mobx-react';
import { SystemInfo } from 'orionos-eve-core';
import { Dimensions, Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {StringUtil} from "../../utils/StringUtil";
import I18n from '../../source/res/I18n';

const { width, height } = Dimensions.get('screen');

const styles = StyleSheet.create({
    container: {
        width: width,
        height: height,
        alignItems: 'center',
        justifyContent: 'flex-end'
    },
    icon: {
        width: 70,
        height: 70,
        marginBottom: 10
    },
    title: {
        color: 'white',
        fontSize: 18,
        marginBottom: 10
    },
    subTitle: {
        color: 'white',
        fontSize: 14,
        marginBottom: 10
    },
    errorCodeText: {
        marginBottom: 5,
        color: 'white',
        fontSize: 10
    },
    hintText: {
        color: 'white',
        fontSize: 8,
        marginBottom: 10
    },
    btnContainer: {
        flexDirection: 'row'
    },
    styleButton1: {
        width: 129,
        height: 31,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        borderRadius: 17,
        backgroundColor: '#1A489F'
    },
    styleButton2: {
        width: 129,
        height: 31,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        borderRadius: 17,
        backgroundColor: '#16B6FF'
    },
    confirm: {
        fontSize: 11,
        color: 'white',
        justifyContent: 'space-between',
        alignItems: 'center'
    }
});

export enum NavErrorType {
    GET_LOST, //找不到路
    WAIT_TIMEOUT, // 多机等待超时
    MULTI_ROBOT_ERROR, // 多机错误
    OUT_MAP, // 超出地图范围
    GLOBAL_PATH_FAILED, // 全局路径规划失败
    DESTINATION_CAN_NOT_ARRIVE, // 目标点无法到达
}

export class NavErrorInfo {
    public errorCode: string = '';
    public title: string = '';
    public subTitle: string = '';
    public hintText: string = '';
    public confirmText: string = I18n.t('confirm');

    public static readonly MULTI_ROBOT_CONFIG_FAIL = -20010001;
    public static readonly MULTI_ROBOT_MAP_NOT_MATCH = -20010002;
    public static readonly MULTI_ROBOT_LORA_DISCONNECT = -20010003;
    public static readonly MULTI_ROBOT_VERSION_NOT_MATCH = -20010004;

    public constructor(errorCode: string, title: string, subTitle?: string, hintText?: string) {
        this.errorCode = errorCode;
        this.title = title;
        if (subTitle) {
            this.subTitle = subTitle;
        }
        if (hintText) {
            this.hintText = hintText;
        }
    }

}

export interface NavErrorViewProps {
    onConfirm: () => void;
    navErrorInfo: NavErrorInfo | undefined;
}

const Display = require('react-native-display').default;

@observer
export class NavErrorView extends React.Component<NavErrorViewProps> {
    private navErrorInfo: NavErrorInfo | undefined;

    public constructor(props: NavErrorViewProps) {
        super(props);
        this.navErrorInfo = props.navErrorInfo;
    }

    public render(): React.ReactNode {
        return (
            <ImageBackground
                source={require('../../../img/common_bg_img.png')}
                style={styles.container}
            >
                <Image
                    style={styles.icon}
                    source={require('../../../img/warning.png')}
                />

                <Text style={styles.title}>
                    {this.navErrorInfo?.title}
                </Text>

                <Text style={styles.subTitle}>
                    {this.navErrorInfo?.subTitle}
                </Text>

                <Display
                    enable={
                        !StringUtil.isEmpty(
                            this.navErrorInfo?.errorCode
                        )
                    }
                >
                    <Text style={styles.errorCodeText}>
                        {I18n.t('errorCode')}:
                        {this.navErrorInfo?.errorCode}
                    </Text>
                </Display>

                <Text style={styles.errorCodeText}>
                        {"ErrorId：" + SystemInfo.getDeviceSn() +'-'+ Date.now()}
                    </Text>

                <Display
                    enable={
                        !StringUtil.isEmpty(
                            this.navErrorInfo?.hintText
                        )
                    }
                >
                    <Text style={styles.hintText}>
                        {this.navErrorInfo?.hintText}
                    </Text>
                </Display>

                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'center',
                        marginBottom: 65
                    }}
                >
                    <TouchableOpacity
                        style={styles.styleButton2}
                        onPress={() => {
                            this.props.onConfirm();
                        }}
                    >
                        <Text style={styles.confirm}>
                            {this.navErrorInfo?.confirmText}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>
        );
    }
}
