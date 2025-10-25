"use strict";

module.exports = function (app) {
  let projectData = {};

  app
    .route("/api/issues/:project")

    //  POST: Tạo issue
    .post(function (req, res) {
      let project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } =
        req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: "required field(s) missing" });
      }

      if (!projectData[project]) projectData[project] = [];

      const newIssue = {
        _id: Date.now().toString(),
        issue_title,
        issue_text,
        created_by,
        assigned_to: assigned_to || "",
        status_text: status_text || "",
        created_on: new Date(),
        updated_on: new Date(),
        open: true,
      };

      projectData[project].push(newIssue);

      return res.json(newIssue);
    })

    //  GET: Lấy danh sách issues
    .get(function (req, res) {
      let project = req.params.project;
      let issues = projectData[project] || [];

    
      for (let key in req.query) {
        issues = issues.filter((i) => i[key] == req.query[key]);
      }

      return res.json(issues);
    })

    //  PUT: Cập nhật issue
    .put(function (req, res) {
      let project = req.params.project;
      const { _id, ...updates } = req.body;

      if (_id === undefined || _id === null || _id === "") {
        return res.json({ error: "missing _id" });
      }

     
      const updateKeys = Object.keys(updates);
      const hasValidUpdate = updateKeys.some((k) => {
        const v = updates[k];
        return v !== undefined && v !== ""; 
      });

      if (!hasValidUpdate) {
        return res.json({ error: "no update field(s) sent", _id: _id });
      }

      const issues = projectData[project];
      if (!issues) {
        return res.json({ error: "could not update", _id: _id });
      }

      const issue = issues.find((i) => i._id === _id);
      if (!issue) {
        return res.json({ error: "could not update", _id: _id });
      }

      
      updateKeys.forEach((k) => {
        const v = updates[k];
        if (v !== undefined && v !== "") issue[k] = v;
      });

      issue.updated_on = new Date();

      return res.json({ result: "successfully updated", _id: _id });
    })

    //  DELETE: Xóa issue
    .delete(function (req, res) {
      let project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: "missing _id" });
      }

      const issues = projectData[project];
      if (!issues) {
        return res.json({ error: "could not delete", _id });
      }

      const index = issues.findIndex((i) => i._id === _id);
      if (index === -1) {
        return res.json({ error: "could not delete", _id });
      }

      issues.splice(index, 1);
      return res.json({ result: "successfully deleted", _id });
    });
};
