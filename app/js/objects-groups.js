/* Categories of the library that cut across the files the objects are drawn in */
{const to={
water:'watercycle aquifer rivercut dam wwtp romembrane pipenet sandfilter pumpcut lysimeter meander floodplain drybed wetland aquiferrecharge contamplume hydrograph hydromodel infiltration karstcave raingarden rainsimulator riverdelta saltintrusion snowpit unithydrograph rivernetwork activatedsludge channelsection clarifier culvert damsection desalplant detentionbasin floodlevee flowflume gatetypes hydraulicjump pumpstation sewersystem siphonpipe watertower weirtypes evappan catchment canalgate',
env:'atmosphere forest cityblock wildfire heatisland airplume carbonblock coralreef mangrove permafrost cyclone airstation droughtmap eddytower elnino jetstream oceangyre landfillcell lifecycle phytoremediation nitrogencycle sealevel tornado icecore iceberg weatherstation oceanlayers sun cloud glacier',
map:'lidarscan emspectrum',
ai:'x_nn perceptron activationfn losssurface overfitting kfoldcv shapbee decisionmap svmmargin randomforest gradboost imagelabels featuremaps embedspace tokeniser humanloop pinnnet digitaltwin k_attn k_diff k_gan k_rl k_gnn k_lstm k_ae k_rag k_fed k_twin'};
for(const[g,l]of Object.entries(to))for(const k of l.split(' '))if(SF.O[k])SF.O[k].g=g;else console.warn('group: no object',k)}
