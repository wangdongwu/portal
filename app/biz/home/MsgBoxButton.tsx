import { Image, StyleSheet, Text, TouchableOpacity , View } from 'react-native';
import React, { Component, ReactChild } from 'react';
import { observer } from 'mobx-react';

import { HomeViewModel } from './HomeViewModel';
import I18n from '../../source/res/I18n';

const styles = StyleSheet.create({
    button: {
        height: '100%',
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingLeft: 3,
        paddingRight: 3,
    },
    container: {
        height: 20,
        width: 70,
        borderRadius: 10,
        position: 'absolute',
        backgroundColor: 'rgba(234, 254, 255, 0.1)',
        right: 27,
        top: 33,
    },
    title: {
        marginLeft: 6,
        fontSize: 9,
        color: 'white',
    },
    redBubble: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#EC6060',
        right: 0,
        top: -4,
    },
    textSum: {
        fontSize:6,
        color: 'white',
    }
});

export interface MsgBoxButtonProps {
    homeAction: HomeViewModel;
}

const TAG = 'MsgBoxButton';

@observer
export class MsgBoxButton extends Component<MsgBoxButtonProps> {
    private homeAction: HomeViewModel;

    public constructor(props: MsgBoxButtonProps) {
        super(props);
        this.homeAction = props.homeAction;
    }

    public componentDidMount(): void {

    }

    public componentWillUnmount(): void {

    }

    public render(): ReactChild | null {
        return (
            <View style={styles.container}>
                <TouchableOpacity style={styles.button} onPress={() => {this.homeAction.showMsgBox()}}>

                    <Image style={{width: 14, height: 14}} source={require('../../../img/msg_box/notice_ding.png')}/>

                    <Text style={styles.title}>{I18n.t('messageCenter')}</Text>

                    {
                        this.getTipView()
                    }

                </TouchableOpacity>
            </View>

        );
    }

    public getTipView(): ReactChild | null {
        if (global.globalMsgBox && global.globalMsgBox.getNotifySum){
            console.log(TAG, "number: " + global.globalMsgBox.getNotifySum())
            if (global.globalMsgBox.getNotifySum() >= 1){
                return (
                    <View style={styles.redBubble}>
                        <Text style={styles.textSum}>{global.globalMsgBox.getNotifySum()}</Text>
                    </View>)
            }
        }
        return null;
    }

}