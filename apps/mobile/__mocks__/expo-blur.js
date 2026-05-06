const React = require('react');
const { View } = require('react-native');

const BlurView = ({ children, intensity: _intensity, tint: _tint, style, ...props }) =>
  React.createElement(View, { testID: 'blur-view', style, ...props }, children);

BlurView.displayName = 'BlurView';

module.exports = { BlurView };
