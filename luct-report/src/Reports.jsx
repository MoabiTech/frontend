import React, { useState, useEffect } from 'react';

function Reports() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchReports();
  }, [search]);

  const fetchReports = async () => {
    try {
      const url = search ? `http://localhost:3001/reports?search=${encodeURIComponent(search)}` : 'http://localhost:3001/reports';
      const response = await fetch(url);
      const data = await response.json();
      setReports(data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const handleDownload = () => {
    window.open('http://localhost:3001/reports/download', '_blank');
  };

  return (
    <div className="reports-panel">
      <h2>Reports</h2>
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Search reports..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="mb-3">
        <button className="btn btn-success" onClick={handleDownload}>Download Reports as Excel</button>
      </div>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Faculty Name</th>
            <th>Class Name</th>
            <th>Week of Reporting</th>
            <th>Date of Lecture</th>
            <th>Course Code</th>
            <th>Lecturer Name</th>
            <th>Actual Students</th>
            <th>Total Registered</th>
            <th>Venue</th>
            <th>Scheduled Time</th>
            <th>Topic Taught</th>
            <th>Learning Outcomes</th>
            <th>Recommendations</th>
          </tr>
        </thead>
        <tbody>
          {reports.map(report => (
            <tr key={report.id}>
              <td>{report.facultyName}</td>
              <td>{report.className}</td>
              <td>{report.weekOfReporting}</td>
              <td>{report.dateOfLecture}</td>
              <td>{report.courseCode}</td>
              <td>{report.lecturerName}</td>
              <td>{report.actualStudentsPresent}</td>
              <td>{report.totalRegisteredStudents}</td>
              <td>{report.venue}</td>
              <td>{report.scheduledTime}</td>
              <td>{report.topicTaught}</td>
              <td>{report.learningOutcomes}</td>
              <td>{report.recommendations}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Reports;
