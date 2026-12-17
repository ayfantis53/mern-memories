/**
 * Jest test environment setup file.
 * Runs automatically before each test suite in the React (MERN) frontend.
 * jest-dom adds custom jest matchers for asserting on DOM nodes.
 * allows you to do things like:
 * expect(element).toHaveTextContent(/react/i)
 * learn more: https://github.com/testing-library/jest-dom
 */

// npm installs
import '@testing-library/jest-dom';


// Mock window.alert with a no-op function since jsdom does not implement browser alert dialogs.
window.alert = jest.fn();

// jsdom doesn't implement TextEncoder yet, so we need this until JS fixes their code. 
// Polyfill TextEncoder and TextDecoder in the global scope.
// Required for dependencies (such as React Router or MongoDB/BSON utilities) that rely on Web Encoding APIs not yet exposed by jsdom.
global.TextEncoder = require('util').TextEncoder;
global.TextDecoder = require('util').TextDecoder;