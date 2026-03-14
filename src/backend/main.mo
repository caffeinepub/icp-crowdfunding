import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Order "mo:core/Order";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Campaign Type
  type Campaign = {
    id : Nat;
    creator : Principal;
    title : Text;
    description : Text;
    goalAmount : Nat;
    deadline : Nat;
    totalRaised : Nat;
    withdrawn : Bool;
    contributions : Map.Map<Principal, Nat>;
  };

  type Contribution = {
    principal : Principal;
    amount : Nat;
  };

  public type CampaignView = {
    id : Nat;
    creator : Principal;
    title : Text;
    description : Text;
    goalAmount : Nat;
    deadline : Nat;
    totalRaised : Nat;
    withdrawn : Bool;
    contributions : [Contribution];
  };

  let campaigns = Map.empty<Nat, Campaign>();
  var nextCampaignId = 0;

  module CampaignView {
    public func fromCampaign(campaign : Campaign) : CampaignView {
      let contributions = campaign.contributions.toArray().map(func((principal, amount)) { { principal; amount } });
      {
        campaign with
        contributions
      };
    };

    public func compareByTitle(a : CampaignView, b : CampaignView) : Order.Order {
      Text.compare(a.title, b.title);
    };
  };

  public shared ({ caller }) func createCampaign(title : Text, description : Text, goalAmount : Nat, deadline : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create campaigns");
    };

    let campaign = {
      id = nextCampaignId;
      creator = caller;
      title;
      description;
      goalAmount;
      deadline;
      totalRaised = 0;
      withdrawn = false;
      contributions = Map.empty<Principal, Nat>();
    };
    campaigns.add(nextCampaignId, campaign);
    let campaignId = nextCampaignId;
    nextCampaignId += 1;
    campaignId;
  };

  public shared ({ caller }) func contributeToCampaign(campaignId : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can contribute to campaigns");
    };

    switch (campaigns.get(campaignId)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?campaign) {
        if (campaign.withdrawn) {
          Runtime.trap("Cannot contribute to a withdrawn campaign");
        };

        let currentTime = Int.abs(Time.now() / 1_000_000_000);
        if (currentTime > campaign.deadline) {
          Runtime.trap("Cannot contribute to a campaign past its deadline");
        };

        let currentContribution = switch (campaign.contributions.get(caller)) {
          case (null) { 0 };
          case (?existingAmount) { existingAmount };
        };
        campaign.contributions.add(caller, currentContribution + amount);
        let updatedCampaign = {
          campaign with
          totalRaised = campaign.totalRaised + amount;
        };
        campaigns.add(campaignId, updatedCampaign);
      };
    };
  };

  public shared ({ caller }) func withdrawFunds(campaignId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can withdraw funds");
    };

    switch (campaigns.get(campaignId)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?campaign) {
        if (campaign.creator != caller) {
          Runtime.trap("Only the campaign creator can withdraw funds");
        };

        let currentTime = Int.abs(Time.now() / 1_000_000_000);
        if (currentTime <= campaign.deadline) {
          Runtime.trap("Cannot withdraw funds before the deadline has passed");
        };

        if (campaign.totalRaised < campaign.goalAmount) {
          Runtime.trap("Cannot withdraw funds. The campaign goal has not been met");
        };

        if (campaign.withdrawn) {
          Runtime.trap("Funds have already been withdrawn from this campaign");
        };

        let updatedCampaign = {
          campaign with
          withdrawn = true;
        };
        campaigns.add(campaignId, updatedCampaign);
      };
    };
  };

  public shared ({ caller }) func refundContribution(campaignId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can request refunds");
    };

    let campaign = switch (campaigns.get(campaignId)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?campaign) { campaign };
    };

    let currentTime = Int.abs(Time.now() / 1_000_000_000);
    if (currentTime <= campaign.deadline) {
      Runtime.trap("Cannot request refund before the deadline has passed");
    };

    if (campaign.totalRaised >= campaign.goalAmount) {
      Runtime.trap("Refunds are not available as the campaign goal was met");
    };

    switch (campaign.contributions.get(caller)) {
      case (null) { Runtime.trap("You have not contributed to this campaign") };
      case (?contribution) {
        campaign.contributions.remove(caller);
        let fallback = campaign;
        campaigns.add(
          campaignId,
          {
            fallback with
            totalRaised = if (contribution > 0 and contribution <= campaign.totalRaised) {
              campaign.totalRaised - contribution;
            } else {
              campaign.totalRaised;
            };
          },
        );
      };
    };
  };

  public query ({ caller }) func getCampaigns() : async [CampaignView] {
    campaigns.values().toArray().map<Campaign, CampaignView>(func(campaign) { CampaignView.fromCampaign(campaign) });
  };

  public query ({ caller }) func getCampaign(id : Nat) : async CampaignView {
    switch (campaigns.get(id)) {
      case (null) { Runtime.trap("Campaign does not exist") };
      case (?campaign) { CampaignView.fromCampaign(campaign) };
    };
  };

  public query ({ caller }) func getContribution(campaignId : Nat, contributor : Principal) : async Nat {
    // Allow contributor to view their own contribution, or admins to view any contribution
    if (caller != contributor and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own contributions");
    };

    switch (campaigns.get(campaignId)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?campaign) {
        switch (campaign.contributions.get(contributor)) {
          case (null) { 0 };
          case (?amount) { amount };
        };
      };
    };
  };
};
