import axios from 'axios';

axios.interceptors.request.use(function (config) {
    logger.log(config)
    return config;
}, function (error) {
    logger.error(error)
    return Promise.reject(error);
});

// Add a response interceptor
axios.interceptors.response.use(function (response) {
    logger.log(response)
    return response;
}, function (error) {
    logger.error(error)
    return Promise.reject(error);
});


export { axios }