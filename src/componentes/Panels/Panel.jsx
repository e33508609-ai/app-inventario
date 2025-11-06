import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  PanResponder,
  Modal,
  ScrollView,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
  TouchableWithoutFeedback
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

export const Panel = ({
  visible = false,
  onClose,
  title = "Panel",
  children,
  height = SCREEN_HEIGHT * 0.8,
  showHeader = true,
  showCloseButton = true,
  backgroundColor = '#ffffff',
  animationDuration = 300,
  backdropColor = 'rgba(0, 0, 0, 0.6)',
  disableBackdropClose = false,
  showDragHandle = true,
}) => {
  const translateY = useRef(new Animated.Value(height)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Detectar teclado
  useEffect(() => {
    const keyboardDidShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setIsKeyboardVisible(true);
        setKeyboardHeight(e.endCoordinates.height);
      }
    );

    const keyboardDidHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setIsKeyboardVisible(false);
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidShow.remove();
      keyboardDidHide.remove();
    };
  }, []);

  // Altura dinámica cuando el teclado está visible
  const dynamicHeight = isKeyboardVisible 
    ? Math.min(height, SCREEN_HEIGHT - keyboardHeight - 50)
    : height;

  const openPanel = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: animationDuration,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: animationDuration,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePanel = () => {
    Keyboard.dismiss();
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: dynamicHeight,
        duration: animationDuration,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: animationDuration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onClose) onClose();
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const swipeThreshold = height * 0.15;
        const velocityThreshold = 0.3;
        
        if (gestureState.dy > swipeThreshold || gestureState.vy > velocityThreshold) {
          closePanel();
        } else {
          openPanel();
        }
      },
    })
  ).current;

  useEffect(() => {
    if (visible) {
      openPanel();
    } else {
      closePanel();
    }
  }, [visible]);

  const handleBackdropPress = () => {
    if (!disableBackdropClose) {
      closePanel();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closePanel}
      presentationStyle="overFullScreen"
    >
      <View style={styles.modalContainer}>
        {/* Backdrop con animación */}
        <Animated.View
          style={[
            styles.backdrop,
            { 
              opacity: backdropOpacity,
              backgroundColor: backdropColor
            }
          ]}
        >
          <TouchableOpacity
            style={styles.backdropTouchable}
            onPress={handleBackdropPress}
            activeOpacity={1}
          />
        </Animated.View>

        {/* Panel principal */}
        <Animated.View
          style={[
            styles.panel,
            {
              height: dynamicHeight,
              backgroundColor,
              transform: [{ translateY }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          {/* Drag Handle */}
          {showDragHandle && (
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>
          )}

          {/* Header */}
          {showHeader && (
            <View style={styles.header}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              {showCloseButton && (
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closePanel}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={24} color="#64748b" />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Contenido con Keyboard Avoiding */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoidingView}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 25}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={true}
              >
                {typeof children === 'function'
                  ? children({ closePanel })
                  : children}
              </ScrollView>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Hook para controlar el panel
export const usePanel = (initialState = false) => {
  const [isVisible, setIsVisible] = useState(initialState);
  
  const open = () => setIsVisible(true);
  const close = () => setIsVisible(false);
  const toggle = () => setIsVisible(!isVisible);
  
  return { 
    isVisible, 
    open, 
    close, 
    toggle,
    panelProps: {
      visible: isVisible,
      onClose: close
    }
  };
};

// Panel de formularios mejorado
export const FormPanel = ({
  visible,
  onClose,
  title = "Formulario",
  onSubmit,
  children,
  submitText = "Guardar",
  cancelText = "Cancelar",
  height = SCREEN_HEIGHT * 0.85,
  disabled = false,
}) => {
  return (
    <Panel
      visible={visible}
      onClose={onClose}
      title={title}
      height={height}
      backgroundColor="#ffffff"
    >
      {({ closePanel }) => (
        <View style={formPanelStyles.container}>
          <ScrollView
            style={formPanelStyles.scrollView}
            contentContainerStyle={formPanelStyles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>

          <View style={formPanelStyles.footer}>
            <TouchableOpacity
              style={[formPanelStyles.cancelButton, disabled && formPanelStyles.disabledButton]}
              onPress={closePanel}
              disabled={disabled}
            >
              <Text style={formPanelStyles.cancelButtonText}>
                {cancelText}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[formPanelStyles.submitButton, disabled && formPanelStyles.disabledButton]}
              onPress={() => {
                if (!disabled) {
                  onSubmit?.();
                  closePanel();
                }
              }}
              disabled={disabled}
            >
              <Text style={formPanelStyles.submitButtonText}>
                {submitText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Panel>
  );
};

// Panel de filtros mejorado
export const FilterPanel = ({
  visible,
  onClose,
  onApplyFilters,
  onResetFilters,
  children,
  applyText = "Aplicar",
  resetText = "Restablecer",
  height = SCREEN_HEIGHT * 0.7,
}) => {
  return (
    <Panel
      visible={visible}
      onClose={onClose}
      title="Filtros"
      height={height}
      backgroundColor="#ffffff"
    >
      {({ closePanel }) => (
        <View style={filterPanelStyles.container}>
          <ScrollView
            style={filterPanelStyles.scrollView}
            contentContainerStyle={filterPanelStyles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            {children}
          </ScrollView>
          
          <View style={filterPanelStyles.footer}>
            <TouchableOpacity
              style={filterPanelStyles.resetButton}
              onPress={() => {
                onResetFilters?.();
              }}
            >
              <Text style={filterPanelStyles.resetButtonText}>
                {resetText}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={filterPanelStyles.applyButton}
              onPress={() => {
                onApplyFilters?.();
                closePanel();
              }}
            >
              <Text style={filterPanelStyles.applyButtonText}>
                {applyText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Panel>
  );
};

// 🎨 ESTILOS MEJORADOS
const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropTouchable: {
    flex: 1,
  },
  panel: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 16,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingTop: 16,
  },
  dragHandle: {
    width: 48,
    height: 5,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    flex: 1,
    marginRight: 16,
  },
  closeButton: {
    padding: 4,
    borderRadius: 8,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
});

const formPanelStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    backgroundColor: '#ffffff',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

const filterPanelStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    backgroundColor: '#ffffff',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  applyButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#10b981',
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default Panel;