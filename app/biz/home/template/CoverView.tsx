import React from 'react';
import { View } from 'react-native';

interface CoverViewProps {
    haveCover: boolean;
    style: any;
}

export default class CoverView extends React.Component<CoverViewProps>{

    public render(): React.ReactChild | null {
        const {haveCover} = this.props;
        return (
            <View style={this.props.style}>
                <View style={{
                    width: '100%', height: '100%',
                    position: 'absolute',
                    backgroundColor: haveCover ? 'black' : 'transparent',
                    opacity:haveCover ? 0.5 : 1,
                    borderRadius: 10,
                    paddingLeft: 5,
                    paddingRight: 5
                }}/>
                {this.props.children}
            </View>
        );
    }
}
